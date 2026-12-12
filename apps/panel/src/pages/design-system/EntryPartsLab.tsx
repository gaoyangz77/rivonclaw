import {
  TkPageEnter,
  TkTableFrame,
  TkText,
  TkVisuallyHidden,
} from "../../components/design-system/index.js";

export function EntryPartsLab() {
  return (
    <section id="entry-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>37</span>
        <div>
          <h2>Visually hidden text and page entry</h2>
          <p>
            Text only a screen reader reads (README 6.82) and the fade a page plays when it appears
            (README 6.83; the full-window loading screen is described there).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkText as="p" tone="muted" size="supporting">
          The "Actions" title of the next column is in the page for a screen reader and takes no room.
        </TkText>
        <TkTableFrame>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>
                  <TkVisuallyHidden>Actions</TkVisuallyHidden>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Brightloom US</td>
                <td />
              </tr>
            </tbody>
          </table>
        </TkTableFrame>
        <TkPageEnter>
          <TkText as="p">A placeholder that fades in like a page.</TkText>
        </TkPageEnter>
        <TkText as="p" tone="muted" size="supporting">
          TkLoadingScreen is the whole window (min-height 100vh), so it is not drawn inside this page.
        </TkText>
      </div>
    </section>
  );
}
