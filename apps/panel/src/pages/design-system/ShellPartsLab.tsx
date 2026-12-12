import { Globe, Sun } from "lucide-react";
import {
  TkBadge,
  TkBanner,
  TkButton,
  TkIconButton,
  TkIconLink,
  TkMenu,
  TkPanel,
  TkRoundAvatar,
  TkStack,
} from "../../components/design-system/index.js";

/** Design Lab section 28: the banner strip, the account avatar, the icon menu and the floating button (README 6.72). */
export function ShellPartsLab() {
  return (
    <section id="shell-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>28</span>
        <div>
          <h2>Banners and shell parts</h2>
          <p>
            The strip at the top of the shell in its four tones and its louder form, the navigation
            avatar, the icon menu with a chosen item, the icon link and the floating pill (README
            6.72). The sidebar, the top bar and the drawer are classes of the shell, not specimens.
          </p>
        </div>
      </div>

      <TkPanel variant="framed" padding="none">
        <div>
          <TkBanner>Your changes are saved in this browser only.</TkBanner>
          <TkBanner tone="info" actions={<TkButton size="sm" variant="primary">Install and restart</TkButton>}>
            A new version is ready.
          </TkBanner>
          <TkBanner
            tone="warning"
            role="alert"
            title="Credits are almost used up"
            actions={<TkButton size="sm" variant="secondary">View plans</TkButton>}
          >
            <span>The AI stops when they run out.</span>
          </TkBanner>
          <TkBanner
            tone="danger"
            role="alert"
            title="Credits are used up"
            actions={
              <>
                <TkButton size="sm" variant="secondary">View plans</TkButton>
                <TkIconButton label="Close" variant="ghost" size="sm">×</TkIconButton>
              </>
            }
          >
            <span>The AI is paused until credits reset.</span>
          </TkBanner>
          <TkBanner tone="danger" emphasis role="alert" title="Desktop is retired">
            <span>Continue in the browser at</span>
            <a href="https://app.example.com">app.example.com</a>
          </TkBanner>
          <TkBanner tone="warning">
            <TkBadge tone="warning">
              <strong>Brightloom US</strong> Customer service is not reachable
            </TkBadge>
          </TkBanner>
        </div>
      </TkPanel>

      <div className="tk-design-lab-patterns">
        <TkPanel variant="framed" padding="md">
          <TkStack gap="md">
            <TkRoundAvatar name="Dana" size="xs" tone="solid" />
            <TkRoundAvatar name="..." size="xs" tone="muted">
              ...
            </TkRoundAvatar>
            <TkRoundAvatar name="Dana" size="xs" />
          </TkStack>
        </TkPanel>
        <TkPanel variant="framed" padding="md">
          <TkStack gap="md">
            <TkMenu
              label="Language"
              triggerLabel="Language"
              triggerIcon={<Globe size={16} />}
              triggerVariant="ghost"
              items={[
                { id: "en", label: "English", selected: true, onSelect: () => {} },
                { id: "zh", label: "中文", selected: false, onSelect: () => {} },
              ]}
            />
            <TkIconLink href="https://example.com" label="Open website" variant="ghost" target="_blank">
              <Sun size={16} />
            </TkIconLink>
            <TkButton floating variant="secondary">
              Back to top
            </TkButton>
          </TkStack>
        </TkPanel>
      </div>
    </section>
  );
}
