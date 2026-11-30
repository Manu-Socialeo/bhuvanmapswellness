import json
import os

with open("public/data/articles.json", "r", encoding="utf-8") as f:
    articles = json.load(f)

js_content = f"""/**
 * Cloudflare Worker: Blogs & Articles API Endpoint
 * Handles /api/blogs, /api/blogs?slug=:slug, /api/blogs?category=:category
 */

const ARTICLES = {json.dumps(articles, ensure_ascii=False)};

export async function onRequestGet(context) {{
  const {{ request, env }} = context;
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");
  const category = url.searchParams.get("category");
  const search = url.searchParams.get("search");

  // Check if D1 database exists with articles
  if (env && env.DB) {{
    try {{
      if (slug) {{
        const row = await env.DB.prepare("SELECT * FROM blogs WHERE slug = ?").bind(slug).first();
        if (row) {{
          return new Response(JSON.stringify({{ success: true, article: JSON.parse(row.data_json || JSON.stringify(row)), source: "D1" }}), {{
            headers: {{
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
              "Cache-Control": "public, max-age=300"
            }}
          }});
        }}
      }}
    }} catch (e) {{
      console.warn("D1 query fallback to static catalog:", e.message);
    }}
  }}

  // Fallback to embedded catalog
  if (slug) {{
    const article = ARTICLES.find(a => a.slug === slug);
    if (!article) {{
      return new Response(JSON.stringify({{ success: false, error: "Article not found", slug }}), {{
        status: 404,
        headers: {{
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }}
      }});
    }}
    return new Response(JSON.stringify({{ success: true, article, source: "StaticCatalog" }}), {{
      headers: {{
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=600"
      }}
    }});
  }}

  let filtered = [...ARTICLES];
  if (category && category !== "all") {{
    filtered = filtered.filter(a => a.categorySlug === category || a.category.toLowerCase() === category.toLowerCase());
  }}

  if (search) {{
    const q = search.toLowerCase();
    filtered = filtered.filter(a => 
      a.title.toLowerCase().includes(q) || 
      a.summary.toLowerCase().includes(q) || 
      (a.tags && a.tags.some(t => t.toLowerCase().includes(q)))
    );
  }}

  return new Response(JSON.stringify({{
    success: true,
    total: filtered.length,
    articles: filtered,
    source: "StaticCatalog"
  }}), {{
    headers: {{
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300"
    }}
  }});
}}

export async function onRequestOptions() {{
  return new Response(null, {{
    status: 204,
    headers: {{
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400"
    }}
  }});
}}
"""

with open("functions/api/blogs.js", "w", encoding="utf-8") as f:
    f.write(js_content)

print(f"Generated functions/api/blogs.js ({len(js_content)} bytes)")
