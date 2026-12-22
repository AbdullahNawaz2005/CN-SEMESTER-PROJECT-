import os
import tempfile
os.environ['DATABASE_URL']='sqlite:///'+tempfile.mktemp(suffix='.db')
from fastapi.testclient import TestClient
from app.main import app

def test_api_flow():
 with TestClient(app) as c:
  assert len(c.get('/api/problems').json())==10
  for problem in c.get('/api/problems').json():
   r=c.post('/api/sessions',json={'problem_id':problem['id']})
   assert r.status_code==201
   v=r.json(); url='/api/sessions/'+v['session_id']; h={'X-Guest-Token':v['guest_token']}
   assert c.get(url,headers={'X-Guest-Token':'x'*43}).status_code==404
   body={'question_id':v['question']['id'],'option_id':'unsure'}
   first=c.post(url+'/answers',json=body,headers=h).json()
   assert c.post(url+'/answers',json=body,headers=h).json()==first
   assert c.post(url+'/back',headers=h).json()['question']['number']==1
   for n in range(3):
    v=c.get(url,headers=h).json()
    r=c.post(url+'/answers',json={'question_id':v['question']['id'],'option_id':'unsure'},headers=h)
    assert r.status_code==200
   assert r.json()['status']=='inconclusive'
   assert len(r.json()['result']['supporting_answers'])==3
   assert c.get('/api/sessions',headers=h).json()[0]['session_id']==v['session_id']
  assert c.post('/api/sessions',json={'problem_id':'invalid'}).status_code==422
  v=c.post('/api/sessions',json={'problem_id':'dns'}).json()
  h={'X-Guest-Token':v['guest_token']}; url='/api/sessions/'+v['session_id']
  assert c.post(url+'/cancel',headers=h).json()['status']=='cancelled'
  assert c.post(url+'/answers',headers=h,json={'question_id':'q0','option_id':'yes'}).status_code==409
