import { useState } from "react";
import {
  TkBadge,
  TkButton,
  TkCellStack,
  TkDisclosure,
  TkFunnel,
  TkFunnelFacts,
  TkFunnelStage,
  TkInteractiveTableRow,
  TkKeyValueList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPersonCell,
  TkSection,
  TkSlidePanes,
  TkTableFrame,
} from "../../components/design-system/index.js";

/** Design System page, section 13: the parts of a data-heavy record page. */
export function DataPartsLab() {
  const [view, setView] = useState<"first" | "second">("first");
  return (
    <section id="data-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>13</span>
        <div>
          <h2>Funnel, slide panes and table cells</h2>
          <p>
            A funnel with side stages, two views of one record in one frame, and the two-line and
            person cells of a table (README 6.52 to 6.54).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkSection
          title="Funnel"
          description="Four stages joined by arrows; what dropped out hangs below its step."
          variant="raised"
        >
          <TkFunnel
            steps={[
              <TkFunnelStage key="a" marker="01" label="Creators found" value="2,400" />,
              <TkFunnelStage
                key="b"
                marker="02"
                label="Passed screening"
                value="780"
                tone="primary"
              >
                <TkFunnelFacts
                  items={[
                    { id: "evaluated", label: "Evaluated", value: "1,150" },
                    { id: "rate", label: "Pass rate", value: "67.8%" },
                  ]}
                />
              </TkFunnelStage>,
              <TkFunnelStage
                key="c"
                marker="03"
                label="Scheduled today"
                value="150"
                tone="primary"
              />,
              <TkFunnelStage
                key="d"
                marker="04"
                label="Invitations sent"
                value="142"
                tone="success"
                actionLabel="Open the creators"
                onActivate={() => undefined}
              />,
            ]}
            branches={[
              {
                id: "before",
                under: 0,
                stage: (
                  <TkFunnelStage
                    marker="01A"
                    label="Left out before screening"
                    value="640"
                    tone="warning"
                    size="branch"
                  >
                    <TkDisclosure label="View breakdown">
                      <TkFunnelFacts
                        items={[
                          { id: "dup", label: "Already seen", value: "500" },
                          { id: "prot", label: "Protected", value: "140" },
                        ]}
                      />
                    </TkDisclosure>
                  </TkFunnelStage>
                ),
              },
              {
                id: "failed",
                under: 2,
                emphasized: true,
                stage: (
                  <TkFunnelStage
                    marker="03A"
                    label="Not delivered"
                    value="8"
                    tone="danger"
                    size="branch"
                  >
                    <p>No failures today.</p>
                  </TkFunnelStage>
                ),
              },
            ]}
          />
        </TkSection>

        <TkSection
          title="Compact summary group"
          description="A group title and its facts at the tight density, for several groups that must fit one screen."
          variant="raised"
        >
          <TkPanel padding="none" data-testid="compact-summary">
            <TkPanelHeader
              density="compact"
              headingLevel={4}
              title="Scope"
              actions={<TkButton variant="link">Edit</TkButton>}
            />
            <TkPanelBody padding="sm">
              <TkKeyValueList
                columns="single"
                labelWidth="sm"
                density="compact"
                overflow="truncate"
                items={[
                  { id: "name", label: "Name", value: "Spring Creators" },
                  {
                    id: "product",
                    label: "Shop · product",
                    value: "Brightloom Home · Brightloom Sunrise Wake-Up Lamp with a long name",
                  },
                ]}
              />
            </TkPanelBody>
          </TkPanel>
        </TkSection>

        <TkSection
          title="Slide panes with table cells"
          description="A list, and the creators behind a row. The hidden pane is inert."
          variant="raised"
        >
          <TkPanel padding="none" clip>
            <TkSlidePanes
              view={view}
              first={
                <>
                  <TkPanelHeader
                    title="Search plans"
                    description="How each plan performed."
                    actions={
                      <TkButton variant="link" onClick={() => setView("second")}>
                        View creators
                      </TkButton>
                    }
                  />
                  <TkTableFrame variant="embedded">
                    <table>
                      <thead>
                        <tr>
                          <th>Plan</th>
                          <th>Progress</th>
                          <th>Yield</th>
                        </tr>
                      </thead>
                      <tbody>
                        <TkInteractiveTableRow highlighted onActivate={() => setView("second")}>
                          <td>
                            <TkCellStack
                              primary="#3 Home office lamps"
                              secondary="Desk lighting for small spaces"
                              tertiary="Followers 10k+ · US"
                            />
                          </td>
                          <td>
                            <TkCellStack
                              primary={<TkBadge tone="success">Active</TkBadge>}
                              secondary="12 / 50 pages"
                            />
                          </td>
                          <td>
                            <TkCellStack primary="1,204" secondary="318 unique creators" />
                          </td>
                        </TkInteractiveTableRow>
                      </tbody>
                    </table>
                  </TkTableFrame>
                </>
              }
              second={
                <>
                  <TkPanelHeader
                    eyebrow="Creator pipeline"
                    title="Creators"
                    actions={
                      <TkButton variant="link" onClick={() => setView("first")}>
                        Back to search plans
                      </TkButton>
                    }
                  />
                  <TkPanelBody>Filters sit here.</TkPanelBody>
                  <TkTableFrame variant="embedded">
                    <table>
                      <thead>
                        <tr>
                          <th>Creator</th>
                          <th className="tk-v1-table-cell-numeric">Followers</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <TkPersonCell
                              name="Mia Chen"
                              detail="@miachen · US"
                              openLabel="Open Mia Chen"
                              onOpen={() => undefined}
                            />
                          </td>
                          <td className="tk-v1-table-cell-numeric">48,200</td>
                          <td>
                            <TkCellStack
                              primary={<TkBadge tone="warning">On hold</TkBadge>}
                              secondary="Waiting for this week's quota"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </TkTableFrame>
                </>
              }
            />
          </TkPanel>
        </TkSection>
      </div>
    </section>
  );
}
