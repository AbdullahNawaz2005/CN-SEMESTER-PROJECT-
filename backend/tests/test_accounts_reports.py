import json
from io import BytesIO
from pathlib import Path
from uuid import uuid4
import jwt
import pytest
from fastapi.testclient import TestClient
from pypdf import PdfReader
from sqlalchemy import select
from app.main import app
from app import auth
from app.models import SessionLocal, User, Feedback

@pytest.fixture
def client():
    auth.ATTEMPTS.clear()
    with TestClient(app) as c: yield c
    auth.ATTEMPTS.clear()

def account(c):
    data={'name':'Test User','email':uuid4().hex+'@example.com','password':'Correct password 123'}
    r=c.post('/api/auth/register',json=data)
    assert r.status_code==201
    return data,r.json(),{'Authorization':'Bearer '+r.json()['access_token']}

def complete(c,h=None):
    v=c.post('/api/sessions',json={'problem_id':'dns'},headers=h or {}).json()
    h=h or {'X-Guest-Token':v['guest_token']}
    url='/api/sessions/'+v['session_id']
    v=c.post(url+'/answers',headers=h,json={'question_id':'q0','option_id':'yes'}).json()
    return url,h,v

def test_register_login_logout_hash(client):
    data,user,h=account(client)
    with SessionLocal() as db:
        stored=db.scalar(select(User).where(User.email==data['email']))
        assert stored.password_hash.startswith('$argon2id$')
        assert auth.HASHER.verify(stored.password_hash,data['password'])
    assert client.get('/api/auth/me',headers=h).json()['email']==data['email']
    assert client.post('/api/auth/register',json=data).status_code==409
    login=client.post('/api/auth/login',json={k:data[k] for k in ('email','password')})
    assert login.status_code==200
    assert client.post('/api/auth/logout',headers=h).status_code==200
    assert client.get('/api/auth/me',headers=h).status_code==401
    assert client.get('/api/auth/me',headers={'Authorization':'Bearer '+login.json()['access_token']}).status_code==200

@pytest.mark.parametrize('email,password',[('absent@example.com','wrong'),('invalid','wrong')])
def test_invalid_credentials(client,email,password):
    assert client.post('/api/auth/login',json={'email':email,'password':password}).status_code in (401,422)

@pytest.mark.parametrize('change',[{'exp':1},{'aud':'other'},{'iss':'other'},{'sub':'other'},{'jti':'other'}])
def test_invalid_claims(client,change):
    _,v,h=account(client)
    claims=jwt.decode(v['access_token'],options={'verify_signature':False});claims.update(change)
    token=jwt.encode(claims,auth.SECRET,algorithm='HS256')
    assert client.get('/api/auth/me',headers={'Authorization':'Bearer '+token}).status_code==401

def test_tampered_token_no_guest_fallback(client):
    url,h,_=complete(client)
    assert client.get(url,headers={**h,'Authorization':'Bearer invalid'}).status_code==401

@pytest.mark.parametrize('method,suffix,body',[('get','',None),('get','/current',None),('get','/report',None),('post','/feedback',{'resolved':True}),('post','/back',None),('post','/cancel',None),('post','/answers',{'question_id':'q0','option_id':'yes'})])
def test_account_isolation(client,method,suffix,body):
    _,_,h=account(client); _,_,other=account(client)
    url,_,_=complete(client,h)
    kwargs={'headers':other}
    if body: kwargs['json']=body
    assert client.request(method,url+suffix,**kwargs).status_code==404
    assert client.get('/api/sessions',headers=other).json()==[]
    assert len(client.get('/api/sessions',headers=h).json())==1

def test_feedback_pdf_snapshot_and_back(client):
    url,h,v=complete(client)
    assert v['resolution']=='pending'
    for resolved in (True,False):
        r=client.post(url+'/feedback',headers=h,json={'resolved':resolved})
        assert r.status_code==200
        assert r.json()['resolution']==('resolved' if resolved else 'unresolved')
    with SessionLocal() as db: assert db.get(Feedback,v['session_id']).response=='unresolved'
    response=client.get(url+'/report',headers=h)
    assert response.status_code==200 and response.headers['content-type']=='application/pdf'
    text=' '.join(p.extract_text() for p in PdfReader(BytesIO(response.content)).pages)
    for value in [v['problem_name'],v['result']['name'],v['result']['explanation'],*v['result']['steps'],'Unresolved']:
        assert ' '.join(value.split()) in ' '.join(text.split())
    assert client.get(url+'/report',headers={'X-Guest-Token':'x'*40}).status_code==404
    assert client.get(url+'/report').status_code==401
    assert client.post(url+'/back',headers=h).json()['resolution']=='pending'
    assert client.get(url+'/report',headers=h).status_code==409
    assert client.post(url+'/feedback',headers=h,json={'resolved':True}).status_code==409

def test_guest_account_separation(client):
    url,guest,_=complete(client)
    _,_,h=account(client)
    assert client.get(url,headers={**guest,**h}).status_code==404
    assert client.get('/api/sessions',headers=h).json()==[]
    assert client.get(url,headers=guest).status_code==200

def test_auth_throttle(client):
    auth.ATTEMPTS.extend([auth.time.monotonic()]*20)
    assert client.post('/api/auth/login',json={'email':'x@example.com','password':'wrong'}).status_code==429

def test_contract_and_cors(client):
    contract=json.loads((Path(__file__).parents[2]/'contracts/openapi.yaml').read_text())
    assert contract==app.openapi()
    response=client.options('/api/auth/login',headers={'Origin':'http://localhost:5173','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type'})
    assert response.status_code==200
    assert response.headers['access-control-allow-origin']=='http://localhost:5173'

def test_wrong_password_and_account_report(client):
    data,_,h=account(client)
    assert client.post('/api/auth/login',json={'email':data['email'],'password':'incorrect password'}).status_code==401
    url,_,_=complete(client,h)
    assert client.get(url+'/report',headers=h).status_code==200
    assert client.post(url+'/feedback',headers=h,json={'resolved':True}).status_code==200
    assert client.get('/api/sessions',headers=h).json()[0]['resolution']=='resolved'

@pytest.mark.parametrize('patch',[{'name':'   '},{'password':'short'},{'email':'bad email'}])
def test_registration_validation(client,patch):
    data={'name':'Test','email':'valid@example.com','password':'Correct password 123'}
    assert client.post('/api/auth/register',json={**data,**patch}).status_code==422
