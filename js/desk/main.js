// The bridge between the museum (js/world.js, a classic script) and the paper activities (these modules).
// The world calls window.Activities.desk(...) and .shelf(...); each opens over the museum and calls back when done.
//
// The source desk is ONE activity. Other social studies activities can sit beside it: add a module and a method here,
// and an interactable in the world that opens it.
import { openDesk } from './desk.js?v=2026-12-06-pass3';
import { openShelf } from './stacks.js';
import { openPaper } from './paper.js';
import { openBook } from './book.js';
import { openFilms } from './film.js';
import { openNotebook, openAnswer, reactionsOf } from './patron.js';
import { CURIOS, openCurioInspect, openCurioShelf } from './curios.js?v=2026-12-06-pass3';
import { BOOKS } from './books.js';
import { BILL, programmeItem } from './films.js';
import { SOURCES, SHELVES, BOXES, shelfOf } from './sources.js?v=2026-12-06-pass3';
import { CASES } from './cases.js';
import { papersOf } from './tasks.js';
import { SAMPLE_COACH, SHELF_COACH } from './tutorial.js';
import { el, button } from './dom.js';

const root = () => document.getElementById('overlays');

window.Activities = {
  CASES, SOURCES, SHELVES, BOXES, shelfOf,
  caseById: (id) => CASES.find((c) => c.id === id),
  docsOf: (c) => [...new Set(c.tasks.flatMap(papersOf))],
  // face: an image URL of Mr. Harrow's head, for the coaching bubble
  desk({ caseId, save, persist, onLeave, onComplete, face, leaveNote }) {
    const C = this.caseById(caseId);
    openDesk(root(), { theCase: C, sources: SOURCES, save, persist, onLeave, onComplete, face, leaveNote, coach: C.coach ? SAMPLE_COACH : null });
  },
  // tutor: true runs Mr. Harrow's filing lesson on this shelf
  // the morning paper (The Standard, 18 May 1910): onClose(read) when it is folded up
  paper(opts) { openPaper(root(), opts || {}); },
  // Miss Lyle's picture books (the low shelf in the Society Library): onClose() when the book is put back
  books(opts) { openBook(root(), opts || {}); },
  // the Nickel picture theatre: the bill (no filmId), or one film ('letter', 'pills', 'map', 'song', 'programme');
  // onClose() when you leave
  films(opts) { openFilms(root(), opts || {}); },
  // patrons (docs/PATRONS.md): the notebook of quote cards ({ desk, onClose }), and the answer card you hand a
  // patron ({ caseId, save, persist, face, onDone })
  notebook(opts) { openNotebook(root(), opts || {}); },
  answer(opts) { openAnswer(root(), opts || {}); },
  // the Archivist's Curio Shelf & specimen inspector (js/desk/curios.js)
  CURIOS,
  curioInspect(opts) { openCurioInspect(root(), opts || {}); },
  curioShelf(opts) { openCurioShelf(root(), opts || {}); },
  // what the patron says about each line you handed over: [text, ...]
  reactions: reactionsOf,
  shelf(opts) { openShelf(root(), { ...opts, sources: SOURCES, coach: opts.tutor ? SHELF_COACH : null, locked: opts.tutor }); },
  catalogue({ face }) {
    const title = document.getElementById('title');
    const catalogue = document.getElementById('archive-catalogue');
    const index = document.getElementById('archive-index');

    const section = (label, entries, open) => {
      const group = el('section');
      group.append(el('h3', null, label));
      for (const { id, title: name } of entries) {
        const entry = button('archive-entry', name);
        entry.onclick = () => {
          catalogue.close();
          title.inert = true;
          open(id, () => {
            title.inert = false;
            catalogue.showModal();
            entry.focus();
          });
        };
        group.append(entry);
      }
      return group;
    };

    index.replaceChildren(
      section('Question sets', CASES, (caseId, back) => this.desk({
        caseId, face, save: {}, persist() {}, onLeave: back, onComplete: back, leaveNote: 'preview only',
      })),
      section('Picture books', BOOKS, (bookId, onClose) => this.books({ bookId, onClose })),
      section('The Nickel', [...BILL.map(programmeItem), { id: 'programme', title: 'The whole programme' }],
        (filmId, onClose) => this.films({ filmId, onClose })),
    );
    catalogue.showModal();
  },
};
const catalogue = document.getElementById('archive-catalogue');
const keyhole = document.getElementById('title-keyhole');
function closeCatalogue() {
  catalogue.close();
  keyhole.focus({ preventScroll: true });
}
document.getElementById('archive-back').onclick = closeCatalogue;
catalogue.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeCatalogue();
});
catalogue.addEventListener('keydown', (event) => event.stopPropagation());
keyhole.disabled = false;
window.dispatchEvent(new Event('activities-ready'));
