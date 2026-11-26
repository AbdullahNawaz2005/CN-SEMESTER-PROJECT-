import json
from pathlib import Path
BASE = Path(__file__).parent / 'knowledge_base'
PROBLEMS, TREES, DIAGNOSES = [json.loads((BASE / (n + '.json')).read_text())['data'] for n in ('problems', 'trees', 'diagnoses')]
VERSION = '1.0.0'
def validate():
    reached = set()
    assert len({p['id'] for p in PROBLEMS}) == 10
    for tree in TREES.values():
        visited = set()
        def walk(node, ancestors):
            assert node not in ancestors, 'Cycle'
            if node in DIAGNOSES:
                reached.add(node)
                assert DIAGNOSES[node]['steps']
                return
            assert node in tree['nodes'], 'Missing branch'
            visited.add(node)
            assert set(tree['nodes'][node]['branches']) == {'yes','no','unsure'}
            for target in tree['nodes'][node]['branches'].values():
                walk(target, ancestors | {node})
        walk(tree['start'], set())
        assert visited == set(tree['nodes'])
    assert reached == set(DIAGNOSES)
def traverse(problem, answers):
    tree = TREES[problem]
    node = tree['start']
    for answer in answers:
        assert answer['question_id'] == node
        node = tree['nodes'][node]['branches'][answer['option_id']]
    return node
validate()
