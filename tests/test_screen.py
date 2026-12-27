import base64
from io import BytesIO
import unittest

from docx import Document
from fastapi.testclient import TestClient
from pypdf import PdfWriter
from pypdf.generic import DictionaryObject, NameObject, DecodedStreamObject

from backend.main import app


def sample(kind, text):
    buf = BytesIO()
    if kind == 'docx':
        doc = Document()
        doc.add_paragraph(text)
        doc.save(buf)
    else:
        writer = PdfWriter()
        page = writer.add_blank_page(width=500, height=500)
        font = DictionaryObject({NameObject(k): NameObject(v) for k, v in (
            ('/Type','/Font'),('/Subtype','/Type1'),('/BaseFont','/Helvetica'))})
        page['/Resources'][NameObject('/Font')] = DictionaryObject({NameObject('/F1'):font})
        stream = DecodedStreamObject()
        stream.set_data(f'BT /F1 12 Tf 10 400 Td ({text}) Tj ET'.encode())
        page[NameObject('/Contents')] = stream
        writer.write(buf)
    return dict(kind=kind, data=base64.b64encode(buf.getvalue()).decode())


class Tests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.payload = dict(job='Python machine learning SQL', weight=60,
                            files=[sample('pdf','SQL'), sample('docx','Python ML SQL')])

    def test_blend(self):
        rows = self.client.post('/api/screen',json=self.payload).json()['rows']
        self.assertEqual([r['id'] for r in rows], [1,0])
        self.assertIn('machine learning',rows[0]['matched'])
        self.assertEqual(rows[1]['matched'],['sql'])
        for r in rows:
            self.assertAlmostEqual(r['score'],.6*r['similarity']+.4*r['coverage'],delta=.011)
        for weight,key in [(0,'coverage'),(100,'similarity')]:
            rows = self.client.post('/api/screen',json=dict(self.payload,weight=weight)).json()['rows']
            self.assertTrue(all(r[key]==r['score'] for r in rows))

    def test_fallback(self):
        response = self.client.post('/api/screen',json=dict(self.payload,job='customer service'))
        for r in response.json()['rows']:
            self.assertIsNone(r['coverage'])
            self.assertEqual(r['score'],r['similarity'])

    def test_invalid(self):
        for change in [dict(weight=101),dict(job='  '),dict(files=[]),
                       dict(files=[dict(kind='pdf',data='YWJj')]),dict(job='zzzzzzzzz')]:
            self.assertIn(self.client.post('/api/screen',json={**self.payload,**change}).status_code,[400,422])
