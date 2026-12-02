from contextlib import asynccontextmanager
from datetime import datetime, timezone, timedelta
import hashlib, secrets, os
from uuid import uuid4
from typing import Literal
from fastapi import FastAPI, Depends, Header, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, delete
from .models import Base, engine, SessionLocal, TroubleshootingSession as S, Answer, Diagnosis, Feedback
from .auth import identity, router as auth_router
from .engine import PROBLEMS, TREES, DIAGNOSES, VERSION, traverse

def now(): return datetime.now(timezone.utc)
@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(engine)
    yield
app=FastAPI(title='NETHELP',version='3.0.0',lifespan=lifespan)
app.add_middleware(CORSMiddleware,allow_origins=os.getenv('CORS_ORIGINS','http://localhost:5173,http://127.0.0.1:5173').split(','),allow_methods=['GET','POST'],allow_headers=['Content-Type','X-Guest-Token','Authorization'],expose_headers=['Content-Disposition'])
@app.exception_handler(HTTPException)
async def http_error(request,exc): return JSONResponse(status_code=exc.status_code,content={'error':{'code':str(exc.status_code),'message':exc.detail}})
@app.exception_handler(RequestValidationError)
async def validation_error(request,exc): return JSONResponse(status_code=422,content={'error':{'code':'422','message':'Invalid request'}})
class Input(BaseModel): model_config=ConfigDict(extra='forbid')
class Start(Input): problem_id:str=Field(min_length=1,max_length=80)
class Submission(Input):
    question_id:str=Field(min_length=1,max_length=80)
    option_id:Literal['yes','no','unsure']
class Option(BaseModel):
    id: str
    text: str
class Question(BaseModel):
    id: str
    number: int
    text: str
    options: list[Option]
class RecordedAnswer(BaseModel):
    question_id: str
    question_text: str
    option_id: str
    option_text: str
    order: int
class DiagnosisResult(BaseModel):
    diagnosis_id: str
    name: str
    explanation: str
    steps: list[str]
    inconclusive: bool
    supporting_answers: list[RecordedAnswer]
class View(BaseModel):
    session_id:str
    problem_id:str
    problem_name:str
    status:Literal['question','diagnosed','inconclusive','cancelled']
    resolution:Literal['pending','resolved','unresolved']
    knowledge_base_version:str
    created_at:str
    question:Question | None=None
    result:DiagnosisResult | None=None
    answers:list[RecordedAnswer]
    guest_token:str | None=None

def db():
    with SessionLocal() as session: yield session

def scope(x_guest_token:str | None=Header(default=None,min_length=32,max_length=128),who=Depends(identity)):
    if who:
        return ('user', who[0])
    if not x_guest_token:
        raise HTTPException(401, 'Guest token or authentication required')
    return ('guest', hashlib.sha256(x_guest_token.encode()).hexdigest())

def owned(id,session,key):
    row=session.get(S,id)
    allowed = row and ((key[0]=='user' and row.owner_user_id==key[1]) or
        (key[0]=='guest' and row.owner_user_id is None and row.guest_hash==key[1] and row.expires_at>now().isoformat()))
    if not allowed: raise HTTPException(404,'Session not found')
    return row


def view(row):
    question=None
    if row.status=='question':
        node=traverse(row.problem_id,row.answers)
        question={'id':node,'number':len(row.answers)+1,'text':TREES[row.problem_id]['nodes'][node]['text'],'options':[{'id':i,'text':t} for i,t in [('yes','Yes'),('no','No'),('unsure','Not sure')]]}
    return dict(session_id=row.id,problem_id=row.problem_id,problem_name=row.problem_name,status=row.status,resolution=row.resolution,knowledge_base_version=row.knowledge_base_version,created_at=row.created_at,question=question,result=row.result,answers=row.answers)
@app.get('/api/problems')
def problems()->list[dict[str,str]]: return PROBLEMS
@app.post('/api/sessions',response_model=View,status_code=201)
def start(body:Start,session=Depends(db),x_guest_token:str | None=Header(default=None,min_length=32,max_length=128),who=Depends(identity)):
    problem=next((p for p in PROBLEMS if p['id']==body.problem_id),None)
    if not problem: raise HTTPException(422,'Unknown problem')
    token=x_guest_token or secrets.token_urlsafe(32)
    row=S(id=str(uuid4()),owner_user_id=who[0] if who else None,guest_hash=hashlib.sha256(token.encode()).hexdigest(),expires_at=(now()+timedelta(days=7)).isoformat(),problem_id=problem['id'],problem_name=problem['name'],created_at=now().isoformat(),updated_at=now().isoformat(),knowledge_base_version=VERSION,answers=[])
    session.add(row); session.commit()
    return {**view(row),'guest_token':None if who else token}
@app.get('/api/sessions',response_model=list[View])
def history(session=Depends(db),key=Depends(scope)):
    query=select(S)
    if key[0]=='user': query=query.where(S.owner_user_id==key[1])
    else: query=query.where(S.owner_user_id.is_(None),S.guest_hash==key[1],S.expires_at>now().isoformat())
    return [view(r) for r in session.scalars(query.order_by(S.created_at.desc()))]
@app.get('/api/sessions/{id}',response_model=View)
@app.get('/api/sessions/{id}/current',response_model=View)
def current(id:str,session=Depends(db),key=Depends(scope)): return view(owned(id,session,key))
@app.post('/api/sessions/{id}/answers',response_model=View)
def answer(id:str,body:Submission,session=Depends(db),key=Depends(scope)):
    row=owned(id,session,key)
    if row.status=='cancelled': raise HTTPException(409,'Session is cancelled')
    prior=next((a for a in row.answers if a['question_id']==body.question_id),None)
    if prior:
        if prior['option_id']==body.option_id: return view(row)
        raise HTTPException(409,'Use Back before changing an answer')
    if row.status!='question' or traverse(row.problem_id,row.answers)!=body.question_id: raise HTTPException(409,'Question is not current')
    snapshot={**body.model_dump(),'question_text':TREES[row.problem_id]['nodes'][body.question_id]['text'],'option_text':{'yes':'Yes','no':'No','unsure':'Not sure'}[body.option_id],'order':len(row.answers)+1}
    row.answers=[*row.answers,snapshot]
    session.add(Answer(id=str(uuid4()),session_id=id,snapshot=snapshot))
    node=traverse(row.problem_id,row.answers)
    if node in DIAGNOSES:
        row.result={**DIAGNOSES[node],'supporting_answers':row.answers}
        row.status='inconclusive' if row.result['inconclusive'] else 'diagnosed'
        row.completed_at=now().isoformat()
        session.merge(Diagnosis(session_id=id,snapshot=row.result))
    row.updated_at=now().isoformat(); session.commit()
    return view(row)
@app.post('/api/sessions/{id}/back',response_model=View)
def back(id:str,session=Depends(db),key=Depends(scope)):
    row=owned(id,session,key)
    if row.status=='cancelled' or not row.answers: raise HTTPException(409,'No previous question')
    session.execute(delete(Feedback).where(Feedback.session_id==id))
    row.resolution='pending'
    row.answers=row.answers[:-1]; row.result=None; row.completed_at=None; row.status='question'
    session.execute(delete(Answer).where(Answer.session_id==id))
    for a in row.answers: session.add(Answer(id=str(uuid4()),session_id=id,snapshot=a))
    session.execute(delete(Diagnosis).where(Diagnosis.session_id==id))
    row.updated_at=now().isoformat(); session.commit(); return view(row)
@app.post('/api/sessions/{id}/cancel',response_model=View)
def cancel(id:str,session=Depends(db),key=Depends(scope)):
    row=owned(id,session,key)
    if row.status not in ('question','cancelled'): raise HTTPException(409,'Only draft sessions can be cancelled')
    row.status='cancelled'; row.updated_at=now().isoformat(); session.commit(); return view(row)

from .network_tools import router as network_router
app.include_router(network_router)

app.include_router(auth_router)

class FeedbackInput(Input):
    resolved: bool = Field(strict=True)

@app.post('/api/sessions/{id}/feedback',response_model=View)
def feedback(id:str,body:FeedbackInput,session=Depends(db),key=Depends(scope)):
    row=owned(id,session,key)
    if row.status not in ('diagnosed','inconclusive'):
        raise HTTPException(409,'Complete troubleshooting before recording feedback')
    row.resolution='resolved' if body.resolved else 'unresolved'
    row.updated_at=now().isoformat()
    session.merge(Feedback(session_id=id,response=row.resolution,created_at=row.updated_at))
    session.commit()
    return view(row)

from fastapi.responses import Response
from .reports import render_report
@app.get('/api/sessions/{id}/report',response_class=Response,responses={200:{'content':{'application/pdf':{'schema':{'type':'string','format':'binary'}}},'description':'Saved session PDF download'}})
def report(id:str,session=Depends(db),key=Depends(scope)):
    row=owned(id,session,key)
    if not row.result:
        raise HTTPException(409,'Complete troubleshooting before downloading a report')
    return Response(render_report(row),media_type='application/pdf',headers={'Content-Disposition':f'attachment; filename="nethelp-{row.id}.pdf"','Cache-Control':'no-store'})

@app.exception_handler(Exception)
async def unexpected_error(request,exc):
    return JSONResponse(status_code=500,content={'error':{'code':'500','message':'Unable to complete the request'}})

@app.middleware('http')
async def private_responses(request,call_next):
    response=await call_next(request)
    if request.url.path.startswith(('/api/auth','/api/sessions')):
        response.headers['Cache-Control']='no-store'
    return response

# One schema source for runtime documentation and the checked in contract.
from fastapi.openapi.utils import get_openapi

def contract_schema():
    schema=get_openapi(title=app.title,version=app.version,routes=app.routes,description='NETHELP backend. Use one worker. Account requests use expiring revocable JWT bearer tokens; guest requests use X-Guest-Token. Accounts never merge guest history. See contracts/INTEGRATION.md.')
    schema['components']['securitySchemes']={'BearerAuth':{'type':'http','scheme':'bearer','bearerFormat':'JWT'},'GuestToken':{'type':'apiKey','in':'header','name':'X-Guest-Token'}}
    schema['components']['schemas']['Error']={'type':'object','required':['error'],'properties':{'error':{'type':'object','required':['code','message'],'properties':{'code':{'type':'string'},'message':{'type':'string'}}}}}
    for path,methods in schema['paths'].items():
        for method,op in methods.items():
            for code,description in [(401,'Missing or invalid credentials'),(403,'Destination rejected'),(404,'Session unavailable'),(409,'State conflict'),(422,'Invalid request'),(429,'Rate limit reached'),(500,'Internal error'),(503,'Diagnostic capacity reached')]:
                op['responses'][str(code)]={'description':description,'content':{'application/json':{'schema':{'$ref':'#/components/schemas/Error'}}}}
            if path.startswith('/api/sessions'):
                op['security']=[{'BearerAuth':[]},{'GuestToken':[]}]
                if path=='/api/sessions' and method=='post': op['security'].append({})
            if path in ('/api/auth/me','/api/auth/logout'): op['security']=[{'BearerAuth':[]}]
    return schema
app.openapi=contract_schema
