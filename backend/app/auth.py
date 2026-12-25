"""Short lived bearer JWTs with database backed logout revocation."""
import os
import re
import secrets
import threading
import time
from collections import deque
from datetime import datetime, timezone, timedelta
from uuid import uuid4
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError, InvalidHashError
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from .models import SessionLocal, User, AuthSession

# Key used to sign login tokens. Without JWT_SECRET a new one is made on every start,
# so everyone has to log in again after a restart.
SECRET = os.getenv('JWT_SECRET') or secrets.token_urlsafe(48)
if len(SECRET) < 32:
    raise RuntimeError('JWT_SECRET must contain at least 32 characters')
HASHER = PasswordHasher()
# Used when the email does not exist, so both cases take about the same time.
DUMMY_HASH = HASHER.hash(secrets.token_urlsafe(32))
# Login and register attempts from the last minute. TTL is the token life: 1800 seconds, 30 minutes.
ATTEMPTS = deque()
LOCK = threading.Lock()
TTL = 1800

def db():
    with SessionLocal() as session:
        yield session

# Slows down password guessing: at most 20 account requests per minute for the whole server.
def throttle():
    with LOCK:
        now = time.monotonic()
        # Drop attempts older than 60 seconds, then count what is left.
        while ATTEMPTS and ATTEMPTS[0] <= now - 60:
            ATTEMPTS.popleft()
        if len(ATTEMPTS) >= 20:
            raise HTTPException(429, 'Too many account requests; try again in one minute')
        ATTEMPTS.append(now)

# Checks the email and password format before anything reaches the database.
class Login(BaseModel):
    model_config = ConfigDict(extra='forbid')
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)
    @field_validator('email')
    @classmethod
    def email_valid(cls, value):
        value = value.strip().lower()
        if not re.fullmatch(r"[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+", value):
            raise ValueError('Invalid email address')
        return value

# Same checks as login, plus a name and a password of at least 12 characters.
class Register(Login):
    name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=12, max_length=128)
    @field_validator('name')
    @classmethod
    def name_valid(cls, value):
        value = value.strip()
        if not value or any(ord(c) < 32 for c in value):
            raise ValueError('Invalid name')
        return value

class UserView(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    email: str
    created_at: str

class TokenView(BaseModel):
    access_token: str
    token_type: str = 'bearer'
    expires_in: int = TTL
    user: UserView

class Message(BaseModel):
    message: str

# Reads the login token and returns who the user is. No token at all means guest.
def identity(authorization: str | None = Header(default=None, max_length=4096), session=Depends(db)):
    if authorization is None:
        return None
    try:
        scheme, token = authorization.split(' ', 1)
        if scheme.lower() != 'bearer':
            raise ValueError()
        # Check the signature, the expiry time and that the token was made by us and for us.
        claims = jwt.decode(token, SECRET, algorithms=['HS256'], audience='nethelp', issuer='nethelp', options={'require':['sub','jti','exp','iat','iss','aud']})
        # The login must still exist in the database. This is what makes logout work.
        active = session.get(AuthSession, claims['jti'])
        if not active or active.user_id != claims['sub'] or active.expires_at <= datetime.now(timezone.utc).isoformat():
            raise ValueError()
        user = session.get(User, active.user_id)
        if not user:
            raise ValueError()
        return user.id, active.id
    except (jwt.InvalidTokenError, ValueError, TypeError, KeyError):
        raise HTTPException(401, 'Invalid or expired authentication token') from None

# For routes that need an account, such as profile and logout.
def required_identity(who=Depends(identity)):
    if who is None:
        raise HTTPException(401, 'Authentication required')
    return who

# Creates a login: saves it in the database, then signs a token that lasts 30 minutes.
def issue(user, session):
    now = datetime.now(timezone.utc)
    expiry = now + timedelta(seconds=TTL)
    sid = str(uuid4())
    session.add(AuthSession(id=sid, user_id=user.id, expires_at=expiry.isoformat()))
    session.commit()
    token = jwt.encode({'sub':user.id,'jti':sid,'iat':now,'exp':expiry,'iss':'nethelp','aud':'nethelp'}, SECRET, algorithm='HS256')
    return TokenView(access_token=token, user=UserView.model_validate(user))

router = APIRouter(prefix='/api/auth', tags=['Authentication'])
# Creates an account. The password is hashed with Argon2 before saving.
@router.post('/register', response_model=TokenView, status_code=201, dependencies=[Depends(throttle)])
def register(body: Register, session=Depends(db)):
    user = User(id=str(uuid4()), name=body.name, email=body.email, password_hash=HASHER.hash(body.password), created_at=datetime.now(timezone.utc).isoformat())
    session.add(user)
    try:
        session.flush()
        return issue(user, session)
    # The email is already used. The message stays vague so it does not confirm that.
    except IntegrityError:
        session.rollback()
        raise HTTPException(409, 'Unable to register with these details') from None

# Checks the password and gives back a token.
@router.post('/login', response_model=TokenView, dependencies=[Depends(throttle)])
def login(body: Login, session=Depends(db)):
    user = session.scalar(select(User).where(User.email == body.email))
    try:
        HASHER.verify(user.password_hash if user else DUMMY_HASH, body.password)
    except (VerificationError, InvalidHashError):
        # Same message for a wrong email and a wrong password, so nobody can test which emails exist.
        raise HTTPException(401, 'Invalid email or password') from None
    if user is None:
        raise HTTPException(401, 'Invalid email or password')
    return issue(user, session)

@router.get('/me', response_model=UserView)
def me(who=Depends(required_identity), session=Depends(db)):
    return session.get(User, who[0])

# Deletes the login from the database, so the token stops working straight away.
@router.post('/logout', response_model=Message)
def logout(who=Depends(required_identity), session=Depends(db)):
    row = session.get(AuthSession, who[1])
    if row:
        session.delete(row)
        session.commit()
    return Message(message='Signed out')
