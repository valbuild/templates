import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { val } from "../../val.config";
import { NotFound } from "../components/NotFound";
import { Container } from "../components/base/Container";
import { Grid } from "../components/base/Grid";
import { Stack } from "../components/base/Stack";
import { Heading } from "../components/typography/Heading";
import { Text } from "../components/typography/Text";
import { PostCard } from "../components/blog/PostCard";
import { newestFirst } from "../components/blog/posts";
import { useVal, useValRoute } from "../val/val.hooks";
import { fetchValRoute } from "../val/val.server";
import pageVal from "./_site.blog.index.val";
import postsVal from "./_site.blog.$slug.val";

/**
 * The page's title and meta description, read on the server for `head`, as
 * `_site.index.tsx` does: editable in the Studio like the rest of the page.
 */
const getMeta = createServerFn().handler(async () => {
  const page = await fetchValRoute(pageVal, {});
  if (!page) {
    return null;
  }
  // `val.raw`: this ends up in `<title>` and `<meta>`.
  return {
    title: val.raw(page.meta.title),
    description: val.raw(page.meta.description),
  };
});

export const Route = createFileRoute("/_site/blog/")({
  loader: () => getMeta(),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.title ?? "Blog" },
      ...(loaderData?.description
        ? [{ name: "description", content: loaderData.description }]
        : []),
    ],
    links: [
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "RSS",
        href: "/rss.xml",
      },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const page = useValRoute(pageVal, {});
  const posts = newestFirst(useVal(postsVal));
  if (!page) {
    return <NotFound />;
  }
  return (
    <main className="py-section">
      <Container>
        <Stack gap="lg">
          <Stack gap="sm" className="max-w-2xl">
            <Heading level={1} size="xl">
              {page.title}
            </Heading>
            {page.intro && (
              <Text size="lg" tone="muted">
                {page.intro}
              </Text>
            )}
          </Stack>
          {posts.length === 0 ? (
            <Text tone="muted">
              No posts yet. Add one in Val Studio, with New page.
            </Text>
          ) : (
            <Grid columns={3}>
              {posts.map(({ url, post }, index) => (
                // The first row is in view when the page opens.
                <PostCard
                  key={url}
                  url={url}
                  post={post}
                  priority={index < 3}
                />
              ))}
            </Grid>
          )}
        </Stack>
      </Container>
    </main>
  );
}
