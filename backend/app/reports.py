"""Reports render saved snapshots only, with escaped text and flowing pagination."""
from io import BytesIO
from xml.sax.saxutils import escape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer

# Turns a saved session into a PDF. It only uses saved data, so the report always matches the session.
def render_report(row):
    output=BytesIO()
    styles=getSampleStyleSheet()
    styles['Normal'].fontSize=10
    styles['Normal'].leading=15
    styles['Heading2'].textColor=colors.HexColor('#292B29')
    # ReportLab builds the page from a list of parts. This list is filled from top to bottom.
    story=[]
    # Adds one paragraph. escape() stops special characters from breaking the PDF.
    def add(text, style='Normal'):
        story.append(Paragraph(escape(str(text)),styles[style]))
        story.append(Spacer(1,8))
    # Title, problem, date and whether it was resolved.
    add('NETHELP Diagnostic Report','Title')
    add(row.problem_name,'Heading2')
    add('Session date: '+row.created_at)
    add('Resolution: '+row.resolution.capitalize())
    add('Recorded questions and answers','Heading2')
    # Every question with the answer the user gave.
    for answer in row.answers:
        add(str(answer['order'])+'. '+answer['question_text'])
        add('Answer: '+answer['option_text'])
    # The likely cause, why, and the steps to try.
    result=row.result
    add('Likely diagnosis','Heading2')
    add(result['name'])
    add(result['explanation'])
    add('Suggested solutions','Heading2')
    for i,step in enumerate(result['steps'],1):
        add(f'{i}. {step}')
    # Page number at the bottom of every page.
    def footer(canvas, doc):
        canvas.setFont('Helvetica',9)
        canvas.setFillColor(colors.HexColor('#555852'))
        canvas.drawRightString(A4[0]-48,28,f'Page {doc.page}')
    # Build the PDF in memory and return it. No file is saved on the server.
    SimpleDocTemplate(output,pagesize=A4,rightMargin=48,leftMargin=48,topMargin=44,bottomMargin=48,title='NETHELP Diagnostic Report',author='NETHELP').build(story,onFirstPage=footer,onLaterPages=footer)
    return output.getvalue()
