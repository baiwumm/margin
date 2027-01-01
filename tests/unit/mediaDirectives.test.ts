import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MdNode } from "../../src/lib/markdown/directiveSyntax.ts";
import {
  parseLinkCard,
  remarkLinkCard,
} from "../../src/lib/markdown/remarkLinkCard.ts";
import { parseMusic, remarkMusic } from "../../src/lib/markdown/remarkMusic.ts";
import {
  normalizeBilibiliId,
  parseVideo,
  remarkVideo,
  videoCacheKey,
} from "../../src/lib/markdown/remarkVideo.ts";
import {
  renderLinkCardHtml,
  renderMusicCardHtml,
  renderVideoCardHtml,
} from "../../src/lib/markdown/mediaHtml.ts";

function paragraph(text: string): MdNode {
  return { type: "paragraph", children: [{ type: "text", value: text }] };
}

function emptyParagraph(): MdNode {
  return { type: "paragraph", children: [] };
}

describe("parseLinkCard", () => {
  it("解析基本写法与站内路径", () => {
    assert.deepEqual(
      parseLinkCard(paragraph("::link-card[https://example.com]")),
      {
        url: "https://example.com",
        note: undefined,
        title: undefined,
        description: undefined,
      },
    );
    assert.equal(
      parseLinkCard(paragraph("::link-card[/p/nestjs-filter]"))?.url,
      "/p/nestjs-filter",
    );
  });

  it("方括号里的说明文字作为 note", () => {
    const parsed = parseLinkCard(
      paragraph("::link-card[https://github.com/baiwumm/margin 项目源码仓库]"),
    );
    assert.equal(parsed?.url, "https://github.com/baiwumm/margin");
    assert.equal(parsed?.note, "项目源码仓库");
  });

  it("解析显式 title / description 覆盖（含 smartypants 弯引号）", () => {
    const straight = parseLinkCard(
      paragraph(
        '::link-card[https://github.com/baiwumm/margin] title="Margin 博客源码" description="基于 Astro 的个人博客"',
      ),
    );
    assert.equal(straight?.title, "Margin 博客源码");
    assert.equal(straight?.description, "基于 Astro 的个人博客");

    const curly = parseLinkCard(
      paragraph(
        "::link-card[https://github.com/baiwumm/margin] title=“Margin 博客源码” description=‘基于 Astro 的个人博客’",
      ),
    );
    assert.equal(curly?.title, "Margin 博客源码");
    assert.equal(curly?.description, "基于 Astro 的个人博客");
  });

  it("GFM 把 URL 解析成 link 节点后仍能取到文本", () => {
    const node: MdNode = {
      type: "paragraph",
      children: [
        { type: "text", value: "::link-card[" },
        {
          type: "link",
          children: [{ type: "text", value: "https://example.com/a" }],
        },
        { type: "text", value: "]" },
      ],
    };
    assert.equal(parseLinkCard(node)?.url, "https://example.com/a");
  });

  it("缺参数、空字符串、未闭合括号与非 URL 都返回 null", () => {
    assert.equal(parseLinkCard(paragraph("::link-card")), null);
    assert.equal(parseLinkCard(paragraph("::link-card[]")), null);
    assert.equal(parseLinkCard(paragraph("::link-card[   ]")), null);
    assert.equal(
      parseLinkCard(paragraph("::link-card[https://example.com")),
      null,
    );
    assert.equal(parseLinkCard(paragraph("::link-card[URL]")), null);
    assert.equal(parseLinkCard(paragraph("::link-card[URL 说明文字]")), null);
    assert.equal(parseLinkCard(emptyParagraph()), null);
    assert.equal(parseLinkCard(paragraph("")), null);
  });

  it("正文里夹带指令、名字相近的段落不误吞", () => {
    assert.equal(
      parseLinkCard(paragraph("看这个 ::link-card[https://example.com]")),
      null,
    );
    assert.equal(
      parseLinkCard(paragraph("::link-cardx[https://example.com]")),
      null,
    );
    assert.equal(
      parseLinkCard({
        type: "heading",
        children: [{ type: "text", value: "::link-card[https://example.com]" }],
      }),
      null,
    );
  });

  it("嵌套方括号按配对括号截断", () => {
    const parsed = parseLinkCard(
      paragraph('::link-card[https://example.com/a[b]] title="说明"'),
    );
    assert.equal(parsed?.url, "https://example.com/a[b]");
    assert.equal(parsed?.title, "说明");
  });
});

describe("parseMusic", () => {
  it("解析平台与 id，未写 platform 默认 netease", () => {
    assert.deepEqual(
      parseMusic(paragraph('::music{platform="netease" id="123"}')),
      {
        id: "123",
        platform: "netease",
        audio: undefined,
      },
    );
    assert.deepEqual(
      parseMusic(
        paragraph("::music{id=212233 audio=/audio/212233.mp3 platform=qq}"),
      ),
      { id: "212233", platform: "qq", audio: "/audio/212233.mp3" },
    );
    assert.equal(
      parseMusic(paragraph("::music{id=97773}"))?.platform,
      "netease",
    );
  });

  it("缺参数、空字符串与畸形写法返回 null", () => {
    assert.equal(parseMusic(paragraph("::music")), null);
    assert.equal(parseMusic(paragraph("::music{}")), null);
    assert.equal(parseMusic(paragraph("::music{platform=qq}")), null);
    assert.equal(parseMusic(paragraph("::music{id=}")), null);
    assert.equal(parseMusic(paragraph("::music{id=123")), null);
    assert.equal(parseMusic(emptyParagraph()), null);
    assert.equal(parseMusic(paragraph("")), null);
    assert.equal(parseMusic(paragraph("::music{id=123} 后面还有文字")), null);
  });

  it("嵌套花括号与引号内的右括号不截断参数", () => {
    const nested = parseMusic(
      paragraph("::music{id=123 meta={a=1} platform=qq}"),
    );
    assert.equal(nested?.id, "123");
    assert.equal(nested?.platform, "qq");

    const quoted = parseMusic(paragraph('::music{id=123 title="a } b"}'));
    assert.equal(quoted?.id, "123");
  });
});

describe("parseVideo", () => {
  it("本地视频解析 src / poster / title", () => {
    assert.deepEqual(
      parseVideo(
        paragraph(
          "::video{src=/videos/route.mp4 poster=/videos/route.jpg title=路由切换}",
        ),
      ),
      {
        src: "/videos/route.mp4",
        poster: "/videos/route.jpg",
        title: "路由切换",
      },
    );
    assert.equal(
      parseVideo(paragraph('::video{src=/v.mp4 title="58 秒看完 Token Usage"}'))
        ?.title,
      "58 秒看完 Token Usage",
    );
  });

  it("B 站 id 支持裸 id 与视频页 URL", () => {
    assert.equal(
      parseVideo(paragraph("::video{id=BV1GJ411x7h7}"))?.id,
      "BV1GJ411x7h7",
    );
    assert.equal(
      parseVideo(
        paragraph("::video{id=https://www.bilibili.com/video/BV1GJ411x7h7/}"),
      )?.id,
      "BV1GJ411x7h7",
    );
    assert.equal(normalizeBilibiliId("av12345"), "av12345");
    assert.equal(normalizeBilibiliId("12345"), "av12345");
    assert.equal(videoCacheKey("BV1GJ411x7h7"), "bvid:BV1GJ411x7h7");
    assert.equal(videoCacheKey("av12345"), "aid:12345");
  });

  it("缺参数、空字符串与非法 id 返回 null", () => {
    assert.equal(parseVideo(paragraph("::video")), null);
    assert.equal(parseVideo(paragraph("::video{}")), null);
    assert.equal(parseVideo(paragraph("::video{poster=/p.jpg}")), null);
    assert.equal(parseVideo(paragraph("::video{id=}")), null);
    assert.equal(parseVideo(paragraph("::video{id=not a url!}")), null);
    assert.equal(parseVideo(emptyParagraph()), null);
    assert.equal(parseVideo(paragraph("")), null);
  });

  it("嵌套花括号与引号内的右括号不截断参数", () => {
    const quoted = parseVideo(
      paragraph('::video{src=/v.mp4 poster=/p.jpg title="含 } 的标题"}'),
    );
    assert.equal(quoted?.title, "含 } 的标题");
    const nested = parseVideo(paragraph("::video{id=BV1GJ411x7h7 meta={a=1}}"));
    assert.equal(nested?.id, "BV1GJ411x7h7");
  });
});

describe("指令插件渲染", () => {
  it(".md 输出 HTML 卡片", async () => {
    const musicTree = { children: [paragraph("::music{id=123 platform=qq}")] };
    remarkMusic()(musicTree, { path: "/content/blog/demo/index.md" });
    assert.equal(musicTree.children[0].type, "html");
    assert.match(
      musicTree.children[0].value ?? "",
      /^<figure class="music-card"/,
    );

    const videoTree = { children: [paragraph("::video{id=BV1GJ411x7h7}")] };
    remarkVideo()(videoTree, { path: "/content/blog/demo/index.md" });
    assert.match(
      videoTree.children[0].value ?? "",
      /data-video-kind="bilibili"/,
    );

    const linkTree = {
      children: [paragraph("::link-card[/p/nestjs-filter]")],
    };
    await remarkLinkCard()(linkTree, { path: "/content/blog/demo/index.md" });
    assert.match(
      linkTree.children[0].value ?? "",
      /href="\/p\/nestjs-filter\/"/,
    );
  });

  it(".mdx：链接卡输出 JSX 组件节点，音乐 / 视频指令不处理（MDX 用组件标签）", async () => {
    const linkTree = {
      children: [paragraph("::link-card[/p/nestjs-filter]")],
    };
    await remarkLinkCard()(linkTree, { path: "/content/blog/demo/index.mdx" });
    const node = linkTree.children[0] as MdNode;
    assert.equal(node.type, "mdxJsxFlowElement");
    assert.equal(node.name, "LinkCard");

    const musicTree = { children: [paragraph("::music{id=123 platform=qq}")] };
    remarkMusic()(musicTree, { path: "/content/blog/demo/index.mdx" });
    assert.equal(musicTree.children[0].type, "paragraph");

    const videoTree = { children: [paragraph("::video{id=BV1GJ411x7h7}")] };
    remarkVideo()(videoTree, { path: "/content/blog/demo/index.mdx" });
    assert.equal(videoTree.children[0].type, "paragraph");
  });

  it("MDX 把花括号解析成表达式时仍能还原指令文本", () => {
    const node: MdNode = {
      type: "paragraph",
      children: [
        { type: "text", value: "::music" },
        { type: "mdxTextExpression", value: 'id="123"' },
      ],
    };
    const parsed = parseMusic(node);
    assert.equal(parsed?.id, "123");
    assert.equal(parsed?.platform, "netease");
  });

  it("站内链接只把 /p/<slug>/ 当文章详情读取 frontmatter，/posts/<slug>/ 不再命中", async () => {
    const internalTree = {
      children: [paragraph("::link-card[/p/nestjs-filter]")],
    };
    await remarkLinkCard()(internalTree, {
      path: "/content/blog/demo/index.md",
    });
    assert.match(
      internalTree.children[0].value ?? "",
      /<span class="link-card-title" data-pagefind-ignore>Nest\.js 实战 \(一\)：使用过滤器优雅地统一处理响应体<\/span>/,
    );

    const legacyTree = {
      children: [paragraph("::link-card[/posts/nestjs-filter]")],
    };
    await remarkLinkCard()(legacyTree, {
      path: "/content/blog/demo/index.md",
    });
    assert.match(
      legacyTree.children[0].value ?? "",
      /<span class="link-card-title" data-pagefind-ignore>\/posts\/nestjs-filter\/<\/span>/,
    );
  });
});

describe("卡片 HTML 降级形态", () => {
  it("站内链接卡不打开新窗口、不带外链图标", () => {
    const html = renderLinkCardHtml({
      href: "/p/nestjs-filter/",
      title: "统一格式响应",
    });
    assert.match(
      html,
      /class="link-card liftable" href="\/p\/nestjs-filter\/"/,
    );
    assert.doesNotMatch(html, /target="_blank"/);
    const host = html.slice(html.indexOf("link-card-host"));
    assert.doesNotMatch(host, /icon-inline/);
  });

  it("外链链接卡带 target / rel 与外链图标", () => {
    const html = renderLinkCardHtml({
      href: "https://example.com/a",
      title: "example.com/a",
    });
    assert.match(html, /target="_blank" rel="noopener noreferrer"/);
    const host = html.slice(html.indexOf("link-card-host"));
    assert.match(host, /icon-inline/);
    assert.doesNotMatch(html, /link-card-desc/);
  });

  it("音乐卡缓存未命中：platform · id + 未缓存歌曲信息、无播放钮", () => {
    const html = renderMusicCardHtml({
      platform: "netease",
      id: "000",
      title: "netease · 000",
      artist: "未缓存歌曲信息",
    });
    assert.match(html, /netease · 000/);
    assert.match(html, /未缓存歌曲信息/);
    assert.doesNotMatch(html, /data-music-toggle/);
    assert.match(html, /music-static/);
  });

  it("音乐卡有 audio 才渲染播放钮与进度条", () => {
    const html = renderMusicCardHtml({
      platform: "qq",
      id: "97773",
      title: "曲名",
      artist: "歌手",
      cover: "https://example.com/cover.jpg",
      audio: "/audio/97773.mp3",
    });
    assert.match(html, /data-music-toggle/);
    assert.match(html, /data-music-progress/);
    assert.match(html, /<audio preload="none" src="\/audio\/97773.mp3"/);
  });

  it("B 站门面激活前不加载第三方资源", () => {
    const html = renderVideoCardHtml({
      kind: "bilibili",
      id: "BV1GJ411x7h7",
      title: "演示视频",
    });
    assert.match(html, /data-video-kind="bilibili"/);
    assert.match(html, /data-video-facade/);
    assert.match(html, /aria-label="播放视频"/);
    assert.doesNotMatch(html, /<iframe/);
    assert.doesNotMatch(html, /player\.bilibili\.com/);
  });

  it("本地视频用原生控件且带 poster", () => {
    const html = renderVideoCardHtml({
      kind: "local",
      src: "/videos/demo/out.mp4",
      poster: "/videos/demo/out.jpg",
    });
    assert.match(
      html,
      /<video class="video-el" controls preload="metadata" playsinline poster="\/videos\/demo\/out\.jpg"/,
    );
  });
});
