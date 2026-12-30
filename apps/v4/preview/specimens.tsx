import { Fragment } from "fict"

function Docs() {
  return (
    <>
      <h1>Working with Markdown</h1>
      <p>Use one renderer for help articles and chat messages. Keep the content in Markdown so writers can edit a document without changing its layout.</p>
      <h2>Set up the renderer</h2>
      <p>Install the <code>markdown</code> component in your Fict project. The CLI copies the renderer into your source tree.</p>
      <pre><code>pnpm dlx @fictjs/shadcn@latest add markdown</code></pre>
      <p>Wrap the rendered document in an <code>article</code>. Add a preset to change the body font, heading font and spacing for this page.</p>
      <h3>Choose a reading width</h3>
      <div class="typeset-scroll">
        <table>
          <thead><tr><th>Surface</th><th>Measure</th><th>Leading</th></tr></thead>
          <tbody>
            <tr><td>Help article</td><td>70ch</td><td>1.75</td></tr>
            <tr><td>Chat message</td><td>60ch</td><td>1.6</td></tr>
            <tr><td>Release notes</td><td>80ch</td><td>1.75</td></tr>
          </tbody>
        </table>
      </div>
      <h2 id="widgets">Embedded components</h2>
      <p>Give interactive widgets their own spacing by adding <code>data-not-typeset</code> to their root element.</p>
      <blockquote><p>Try a long heading and a short paragraph together. The gap between them is often the first place a change in rhythm shows up.</p></blockquote>
    </>
  )
}

function Chat() {
  return (
    <>
      <div class="specimen-message" data-not-typeset>How do I keep an article easy to scan?</div>
      <p>Start with the section headings. Read them in order, without the paragraphs. They should explain what the reader will learn.</p>
      <ol>
        <li><strong>Put the action first.</strong> A heading like “Choose a font” tells the reader what to do next.</li>
        <li>Keep a short example beside the rule it demonstrates.</li>
        <li>Use a table for comparisons with more than two choices.</li>
      </ol>
      <div class="specimen-message" data-not-typeset>What about code and keyboard shortcuts?</div>
      <p>Keep short identifiers like <code>line-height</code> inline. Use <kbd>⌘</kbd> + <kbd>K</kbd> for a shortcut and a fenced block for a full example.</p>
      <pre><code>{".article {\n  max-inline-size: 65ch;\n  line-height: 1.75;\n}"}</code></pre>
    </>
  )
}

function Article() {
  return (
    <>
      <h1>The quiet work of setting type</h1>
      <p><em>Field notes from the last proof of a pocket guide</em></p>
      <p>When the first proofs came back, we took them out to the station. Under the white light on the platform the thin grey captions were barely visible. Inside the train they disappeared altogether.</p>
      <p>We had spent the morning arguing about the cover. Now we were looking at the smallest letters in the book.</p>
      <h2>Read it where it will live</h2>
      <p>The next proof went into a coat pocket for a week. Each time we opened the book on the move, a different detail stood out. A route number split across two lines. A narrow column made a familiar street name look strange.</p>
      <blockquote><p>By Friday, the most useful tool on the desk was a folded sheet of paper with six pencil marks.</p></blockquote>
      <p>Two small changes did most of the work. We darkened the captions and reopened the space above every stop name. A line of type could finally be found at a glance.</p>
      <hr />
      <p><small>From the notebook of a traveling editor.</small></p>
    </>
  )
}

function Changelog() {
  return (
    <>
      <h1>Field journal updates</h1>
      <div class="specimen-date" data-not-typeset>June 12 · Version 2.3</div>
      <h2>Offline notebooks</h2>
      <p>Save a notebook before leaving home. You can now add observations, photos and map pins without a connection.</p>
      <ul>
        <li>Choose <strong>Keep offline</strong> from the notebook menu.</li>
        <li>Check the download status next to the cover.</li>
        <li>Review any edits that need attention when you reconnect.</li>
      </ul>
      <hr />
      <div class="specimen-date" data-not-typeset>May 20 · Version 2.2</div>
      <h2>Export a day of sketches</h2>
      <p>Open a date and press <kbd>Shift</kbd> + <kbd>E</kbd> to save a PDF. Captions and page numbers follow your reading order.</p>
    </>
  )
}

function Notes() {
  return (
    <>
      <h1>Book club notes</h1>
      <p><mark>Thursday, 6 pm</mark> · Reading room, second floor</p>
      <h2>Before we meet</h2>
      <ul>
        <li><del>Reserve the room and pick up the key.</del></li>
        <li>Print eight copies of the <a href="#questions">discussion questions</a>.</li>
        <li>Bring a passage to read aloud.
          <ul><li>One paragraph is plenty.</li><li>Write down its page number.</li></ul>
        </li>
      </ul>
      <h2 id="questions">Questions for the group</h2>
      <ol>
        <li>What did you notice about the opening sentence on a second reading?</li>
        <li>Where does the narrator first change their mind?</li>
        <li>Which line would you keep on a postcard?</li>
      </ol>
    </>
  )
}

export const previews = { docs: Docs, chat: Chat, article: Article, changelog: Changelog, notes: Notes }
