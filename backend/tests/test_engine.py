import unittest
from app.engine import TREES, DIAGNOSES, traverse, validate
class EngineTests(unittest.TestCase):
 def test_validation(self): validate()
 def test_every_branch(self):
  terminals=set()
  for problem,tree in TREES.items():
   def walk(node,answers):
    self.assertEqual(traverse(problem,answers),node)
    if node in DIAGNOSES:
     terminals.add(node); return
    for option,target in tree['nodes'][node]['branches'].items():
     walk(target,answers+[{'question_id':node,'option_id':option}])
   walk(tree['start'],[])
  self.assertEqual(terminals,set(DIAGNOSES))
if __name__=='__main__': unittest.main()
