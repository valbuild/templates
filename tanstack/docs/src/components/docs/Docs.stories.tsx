import type { Meta, StoryObj } from "@storybook/react";
import { text } from "../../stories/fixtures";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";
import type { DocPageSchema } from "./doc.val";
import { DocsPager } from "./DocsPager";
import { DocsSidebar } from "./DocsSidebar";
import { docsOrder } from "./docsOrder.val";

const meta = {
  title: "Docs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const page = (title: string): DocPageSchema => ({
  title: text(title),
  description: null,
  blocks: [],
});

const order = docsOrder(
  [
    {
      label: "Getting started",
      pages: ["/docs/introduction", "/docs/install"],
    },
    { label: "Guides", pages: ["/docs/guides/deploy", "/docs/guides/themes"] },
  ],
  [
    "/docs/introduction",
    "/docs/install",
    "/docs/guides/deploy",
    "/docs/guides/themes",
  ],
);
const byUrl = new Map<string, DocPageSchema>([
  ["/docs/introduction", page("Introduction")],
  ["/docs/install", page("Installation")],
  ["/docs/guides/deploy", page("Deploying")],
  ["/docs/guides/themes", page("Themes")],
]);

export const Sidebar: Story = {
  render: () => (
    <div className="max-w-56">
      <DocsSidebar
        groups={order.groups}
        byUrl={byUrl}
        current="/docs/install"
      />
    </div>
  ),
};

export const Code: Story = {
  render: () => (
    <CodeBlock
      filename={text("Terminal")}
      code={text("pnpm install\npnpm dev")}
    />
  ),
};

export const Callouts: Story = {
  render: () => (
    <div className="max-w-2xl">
      {(["note", "tip", "warning"] as const).map((tone) => (
        <Callout
          key={tone}
          tone={tone}
          title={null}
          text={[{ tag: "p", children: [`A ${tone}, in a sentence or two.`] }]}
        />
      ))}
    </div>
  ),
};

export const Pager: Story = {
  render: () => (
    <div className="max-w-2xl">
      <DocsPager
        previous={{ url: "/docs/introduction", page: page("Introduction") }}
        next={{ url: "/docs/guides/deploy", page: page("Deploying") }}
      />
    </div>
  ),
};
