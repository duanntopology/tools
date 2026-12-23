# Bits to Atoms experimental tools

The shared index bar for the small browser tools at <https://bits-to-atoms.com/experimental-tools/>.

- `nav.js` draws the bar along the top of each tool and hands a file from one tool to the next
  (kept in the browser's own storage; nothing is uploaded).
- `index.html` sends visitors to the tools page on bits-to-atoms.com.

## The tools

| Tool | Runs at | Source |
|---|---|---|
| hatchlab | <https://bits-to-atoms.com/hatchlab/> | <https://github.com/duanntopology/hatchlab> |
| Kirigami object maker | <https://bits-to-atoms.com/kirigami-object-maker/> | <https://github.com/duanntopology/kirigami> |
| Kirigami pop-up maker | <https://bits-to-atoms.com/kirigami-popup-maker/> | <https://github.com/duanntopology/kirigami> |
| Photo cookie cutter maker | <https://bits-to-atoms.com/cookie-cutter-maker-9t4x/> | <https://github.com/duanntopology/photo-cookie-cutter-maker> |

## Adding a tool

1. Add one entry to `TOOLS` in `nav.js` (id, name, where it lives, what files it takes).
2. In the tool's page: `<script src="/tools/nav.js" data-tool="its-id"></script>`, and leave room for
   the bar with the CSS variable `--b2a-nav-h` (it is unset when the script did not load).
3. To take a file: `const item = await B2ATools.receive()` on start.
   To hand one over: `B2ATools.send('other-id', {kind: '3mf', name, data})`.

## Licence

MIT. See [LICENSE](LICENSE).
