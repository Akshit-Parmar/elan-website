import sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from startup_hints import add_startup_hints, dependencies

class StartupHintsTest(unittest.TestCase):
    def test_static_graph_cycles_and_lazy_modules(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder); assets=root/'assets'; assets.mkdir()
            (assets/'app.js').write_text("import {x} from './session.js';\nconst lazy=()=>import('./editor.js');")
            (assets/'session.js').write_text("import './app.js';\nexport {x} from './client.js';")
            (assets/'client.js').write_text('export const x=1;')
            (assets/'editor.js').write_text('export const privateEditor=true;')
            self.assertEqual(dependencies(root, ['/assets/app.js']), ['/assets/app.js','/assets/client.js','/assets/session.js'])
            page=root/'admin.html';page.write_text('<html><head></head><body><script type="module" src="/assets/app.js"></script></body></html>')
            public=root/'index.html';public.write_text('<html><head></head></html>')
            self.assertEqual(add_startup_hints(root),1)
            self.assertEqual(add_startup_hints(root),0)
            self.assertNotIn('modulepreload',public.read_text())
            self.assertNotIn('editor.js',page.read_text())
            self.assertIn('as="fetch" crossorigin',page.read_text())
            login=root/'login.html';login.write_text('<head></head><main data-app="login"></main>')
            self.assertEqual(add_startup_hints(root),1)
            self.assertIn('modulepreload',login.read_text())

if __name__=='__main__': unittest.main()
