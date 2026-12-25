from sqlalchemy import create_engine, String, ForeignKey, JSON
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker
import os
class Base(DeclarativeBase): pass
# People who registered. Only a hash of the password is stored, never the password itself.
class User(Base):
    __tablename__='users'
    id: Mapped[str]=mapped_column(primary_key=True)
    name: Mapped[str]
    email: Mapped[str]=mapped_column(unique=True)
    password_hash: Mapped[str]
    created_at: Mapped[str]
# The main table. One row is one troubleshooting attempt, from picking a problem to the result.
class TroubleshootingSession(Base):
    __tablename__='sessions'
    id: Mapped[str]=mapped_column(primary_key=True)
    # Empty for guests. Guests are matched by the hash of their secret token instead.
    owner_user_id: Mapped[str | None]=mapped_column(ForeignKey('users.id'))
    guest_hash: Mapped[str]
    expires_at: Mapped[str]
    problem_id: Mapped[str]
    problem_name: Mapped[str]
    created_at: Mapped[str]
    updated_at: Mapped[str]
    completed_at: Mapped[str | None]
    # status is where the session is (question, diagnosed, inconclusive, cancelled).
    # resolution is what the user told us afterwards (pending, resolved, unresolved).
    status: Mapped[str]=mapped_column(default='question')
    resolution: Mapped[str]=mapped_column(default='pending')
    knowledge_base_version: Mapped[str]
    # The answers in order, and a full copy of the diagnosis so old sessions never change.
    answers: Mapped[list]=mapped_column(JSON,default=list)
    result: Mapped[dict | None]=mapped_column(JSON,nullable=True)
# One row for each recorded answer.
class Answer(Base):
    __tablename__='answers'
    id: Mapped[str]=mapped_column(primary_key=True)
    session_id: Mapped[str]=mapped_column(ForeignKey('sessions.id'))
    snapshot: Mapped[dict]=mapped_column(JSON)
# The final diagnosis of a session.
class Diagnosis(Base):
    __tablename__='diagnoses'
    session_id: Mapped[str]=mapped_column(ForeignKey('sessions.id'),primary_key=True)
    snapshot: Mapped[dict]=mapped_column(JSON)
# Planned for saving ping, DNS and TCP results. Not used yet.
class DiagnosticTest(Base):
    __tablename__='diagnostic_tests'
    id: Mapped[str]=mapped_column(primary_key=True)
    session_id: Mapped[str | None]=mapped_column(ForeignKey('sessions.id'))
    kind: Mapped[str]
    result: Mapped[dict]=mapped_column(JSON)
    created_at: Mapped[str]
# Whether the suggested steps fixed the problem.
class Feedback(Base):
    __tablename__='feedback'
    session_id: Mapped[str]=mapped_column(ForeignKey('sessions.id'),primary_key=True)
    response: Mapped[str]
    created_at: Mapped[str]
# SQLite is a single file. FastAPI uses several threads, so SQLite's one thread check is turned off.
engine=create_engine(os.getenv('DATABASE_URL','sqlite:///./nethelp.db'),connect_args={'check_same_thread':False})
SessionLocal=sessionmaker(engine)

# Active logins. Logging out deletes the row, which makes that token useless.
class AuthSession(Base):
    __tablename__ = 'auth_sessions'
    id: Mapped[str] = mapped_column(primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    expires_at: Mapped[str]
