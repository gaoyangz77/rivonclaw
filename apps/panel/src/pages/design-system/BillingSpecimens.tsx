import {
  TkBadge,
  TkPlanRow,
  TkSection,
  TkSegmentedMeter,
  TkTableFrame,
} from "../../components/design-system/index.js";

/** Design Lab specimens for the billing components: the segmented meter and the plan row. */
export function BillingSpecimens() {
  return (
    <>
      <TkSection
        title="Segmented meter"
        description="One allowance spent in named parts; every value is repeated as text."
        variant="raised"
      >
        <TkSegmentedMeter
          label="Credits used this month"
          total={1000}
          valueText="720 of 1,000 credits used"
          segments={[
            { id: "cs", label: "AI customer service", value: 480, valueLabel: "480", series: 1 },
            { id: "affiliate", label: "AI creators", value: 160, valueLabel: "160", series: 2 },
            { id: "other", label: "Other", value: 80, valueLabel: "80", series: 3 },
          ]}
        />
        <TkSegmentedMeter
          label="Credits used this month, nearly exhausted"
          total={1000}
          state="warning"
          valueText="940 of 1,000 credits used"
          segments={[
            { id: "cs", label: "AI customer service", value: 700, valueLabel: "700", series: 1 },
            { id: "affiliate", label: "AI creators", value: 180, valueLabel: "180", series: 2 },
            { id: "other", label: "Other", value: 60, valueLabel: "60", series: 3 },
          ]}
        />
        <TkSegmentedMeter
          label="Credits used this month, exhausted"
          total={1000}
          state="danger"
          valueText="1,004 of 1,000 credits used"
          segments={[
            { id: "cs", label: "AI customer service", value: 804, valueLabel: "804", series: 1 },
            { id: "affiliate", label: "AI creators", value: 160, valueLabel: "160", series: 2 },
            { id: "other", label: "Other", value: 40, valueLabel: "40", series: 3 },
          ]}
        />
      </TkSection>

      <TkSection
        title="Plan row"
        description="The current plan is tinted and says so; a level the account cannot buy reads quieter."
        variant="raised"
      >
        <TkTableFrame>
          <table>
            <thead>
              <tr>
                <th>Plan</th>
                <th>Credits per month</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <TkPlanRow state="unavailable">
                <td>L1</td>
                <td>1,500</td>
                <td>Available after the period ends</td>
              </TkPlanRow>
              <TkPlanRow state="current">
                <td>L2</td>
                <td>2,500</td>
                <td>
                  <TkBadge tone="accent">Current plan</TkBadge>
                </td>
              </TkPlanRow>
              <TkPlanRow>
                <td>L3</td>
                <td>4,000</td>
                <td>Upgrade</td>
              </TkPlanRow>
            </tbody>
          </table>
        </TkTableFrame>
      </TkSection>
    </>
  );
}
