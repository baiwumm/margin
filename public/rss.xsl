<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes" />

  <xsl:template match="/">
    <html lang="zh-CN">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>
          <xsl:value-of select="/rss/channel/title" />
          <xsl:text> · RSS</xsl:text>
        </title>
        <link rel="stylesheet" href="/fonts/maple-mono-cn/maple-mono-cn.css" />
        <style>
          :root {
            color-scheme: light dark;
            --paper: #f4f0e7;
            --ink: #241f19;
            --ink-soft: #5c5348;
            --ink-muted: #847a6c;
            --accent: #c64a30;
            --hairline: #e6dfd2;
            --font-stack: "Maple Mono CN", "Maple Fallback Cascadia",
              "Maple Fallback Consolas", "Maple Fallback CJK", ui-monospace,
              "SFMono-Regular", "Cascadia Code", Consolas, "PingFang SC",
              "Microsoft YaHei", monospace;
          }

          @media (prefers-color-scheme: dark) {
            :root {
              --paper: #1c1814;
              --ink: #f0e9dd;
              --ink-soft: #c8beaf;
              --ink-muted: #8f8477;
              --accent: #e8785e;
              --hairline: #352f27;
            }
          }

          * {
            box-sizing: border-box;
          }

          html {
            background-color: var(--paper);
            color: var(--ink);
            font-family: var(--font-stack);
            -webkit-font-smoothing: antialiased;
          }

          body {
            min-height: 100vh;
            margin: 0;
            background-color: var(--paper);
            color: var(--ink);
            font-family: var(--font-stack);
            font-size: 1rem;
            line-height: 1.6;
          }

          .feed {
            width: min(100% - 2rem, 760px);
            margin-inline: auto;
            padding: 56px 0 72px;
          }

          .feed-head {
            padding-bottom: 28px;
            border-bottom: 1px solid var(--hairline);
          }

          .feed-title {
            margin: 0;
            font-size: 1.5rem;
            font-weight: 400;
            line-height: 1.3;
          }

          .feed-desc {
            margin: 10px 0 0;
            color: var(--ink-soft);
            font-size: 0.9375rem;
            line-height: 1.75;
          }

          .feed-hint {
            margin: 24px 0 8px;
            color: var(--ink-soft);
            font-size: 0.8125rem;
            line-height: 1.6;
          }

          .feed-url {
            margin: 0;
            padding: 10px 14px;
            border: 1px solid var(--hairline);
            border-radius: 8px;
            color: var(--ink);
            font-family: var(--font-stack);
            font-size: 0.8125rem;
            line-height: 1.6;
            overflow-wrap: anywhere;
          }

          .items {
            margin: 0;
            padding: 0;
            list-style: none;
          }

          .item {
            padding: 20px 0;
            border-bottom: 1px solid var(--hairline);
          }

          .item-date {
            margin: 0;
            color: var(--ink-muted);
            font-family: var(--font-stack);
            font-size: 0.8125rem;
            line-height: 1.5;
            letter-spacing: 0.02em;
          }

          .item-title {
            margin: 6px 0 0;
            font-size: 1.125rem;
            font-weight: 400;
            line-height: 1.5;
          }

          .item-title a {
            color: var(--ink);
            text-decoration: none;
          }

          .item-title a:hover {
            color: var(--accent);
          }

          .item-title a:focus-visible {
            outline: 2px solid var(--accent);
            outline-offset: 3px;
          }

          .item-desc {
            margin: 8px 0 0;
            color: var(--ink-soft);
            font-size: 0.9375rem;
            line-height: 1.75;
          }

          @media (max-width: 639px) {
            .feed {
              padding: 32px 0 48px;
            }
          }
        </style>
      </head>
      <body>
        <main class="feed">
          <header class="feed-head">
            <h1 class="feed-title">
              <xsl:value-of select="/rss/channel/title" />
            </h1>
            <p class="feed-desc">
              <xsl:value-of select="/rss/channel/description" />
            </p>
            <p class="feed-hint">用阅读器订阅</p>
            <p class="feed-url">https://www.baiwumm.com/rss.xml</p>
          </header>
          <ol class="items">
            <xsl:for-each select="/rss/channel/item">
              <li class="item">
                <p class="item-date">
                  <xsl:value-of select="pubDate" />
                </p>
                <h2 class="item-title">
                  <a href="{link}">
                    <xsl:value-of select="title" />
                  </a>
                </h2>
                <p class="item-desc">
                  <xsl:value-of select="description" />
                </p>
              </li>
            </xsl:for-each>
          </ol>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
