import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

SITEMAP_URL = "https://sadhiin.github.io/sitemap.xml"

def validate_sitemap():
    print(f"Fetching sitemap from: {SITEMAP_URL}")
    try:
        with urllib.request.urlopen(SITEMAP_URL, timeout=10) as response:
            content = response.read()
            print(f"Fetched {len(content)} bytes.")
    except urllib.error.URLError as e:
        print(f"Error fetching sitemap: {e}")
        return

    try:
        # Check if content is empty
        if not content.strip():
            print("Error: Sitemap content is empty.")
            return

        # Attempt to parse XML
        root = ET.fromstring(content)
        print("XML Parsed successfully.")
        
        # Namespace handling
        ns = {'sitemap': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
        
        urls = root.findall('sitemap:url', ns)
        print(f"Found {len(urls)} URLs in sitemap.")
        
        if len(urls) == 0:
             # Try without namespace or check for sitemap index
             if root.tag.endswith('sitemapindex'):
                 print("This is a sitemap index.")
                 sitemaps = root.findall('sitemap:sitemap', ns)
                 print(f"Found {len(sitemaps)} child sitemaps.")
             else:
                 # Fallback search
                 urls = root.findall('url') 
                 print(f"Found {len(urls)} URLs without namespace.")

        # Check a few URLs for accessibility
        print("\nChecking accessibility of first 5 URLs...")
        for i, url_tag in enumerate(urls[:5]):
            loc = url_tag.find('sitemap:loc', ns)
            if loc is not None:
                url = loc.text
                print(f"Checking {url}...", end=" ")
                try:
                    req = urllib.request.Request(url, method='HEAD')
                    with urllib.request.urlopen(req, timeout=5) as res:
                        print(f"Status: {res.status}")
                except urllib.error.HTTPError as e:
                    print(f"Status: {e.code} (Error)")
                except Exception as e:
                    print(f"Error: {e}")
            else:
                print(f"Item {i} has no <loc> tag.")

    except ET.ParseError as e:
        print(f"XML Parse Error: {e}")
        print("First 200 chars of content:")
        print(content[:200])
    except Exception as e:
        print(f"Unexpected error: {e}")

if __name__ == "__main__":
    validate_sitemap()
