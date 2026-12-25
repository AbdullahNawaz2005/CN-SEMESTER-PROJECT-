import json
from pathlib import Path
BASE = Path(__file__).parent / 'knowledge_base'
PROBLEMS, TREES, DIAGNOSES = [json.loads((BASE / (n + '.json')).read_text())['data'] for n in ('problems', 'trees', 'diagnoses')]
VERSION = '1.0.0'
# Checks every decision tree once, when the server starts.
# If a tree is broken the assert fails and the server does not start, so users never see it.
def validate():
    # Diagnoses that at least one path leads to.
    reached = set()
    assert len({p['id'] for p in PROBLEMS}) == 10
    # Check the trees one by one, noting which questions we manage to visit.
    for tree in TREES.values():
        visited = set()
        # Depth first search: go down each branch until it ends at a diagnosis.
        # ancestors holds the questions already on this path.
        def walk(node, ancestors):
            # Seeing the same question twice on one path means the tree loops forever.
            assert node not in ancestors, 'Cycle'
            # A diagnosis is the end of a path. It must have solution steps to show the user.
            if node in DIAGNOSES:
                reached.add(node)
                assert DIAGNOSES[node]['steps']
                return
            # Not a diagnosis, so it has to be a question that exists in this tree.
            assert node in tree['nodes'], 'Missing branch'
            visited.add(node)
            # Every question needs all three answers, otherwise the user could get stuck.
            assert set(tree['nodes'][node]['branches']) == {'yes','no','unsure'}
            # Follow each answer and add this question to the current path.
            for target in tree['nodes'][node]['branches'].values():
                walk(target, ancestors | {node})
        walk(tree['start'], set())
        # Every question must be reachable from the start.
        assert visited == set(tree['nodes'])
    # Every diagnosis must be used by some tree.
    assert reached == set(DIAGNOSES)
# Finds where the user is by replaying their saved answers from the first question.
# Returns the next question id, or a diagnosis id if the path has ended. O(n) for n answers.
def traverse(problem, answers):
    tree = TREES[problem]
    node = tree['start']
    # Each answer moves us one step down the tree.
    for answer in answers:
        # The saved answer must belong to the question we are on.
        assert answer['question_id'] == node
        # Take the branch for yes, no or unsure to get the next node.
        node = tree['nodes'][node]['branches'][answer['option_id']]
    return node
validate()
