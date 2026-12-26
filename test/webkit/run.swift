// Drives the real macOS WebKit engine (the one in Safari) over the local preview. Outside hosts are blocked.
import WebKit
let base = CommandLine.arguments[1], js = try! String(contentsOfFile: CommandLine.arguments[2], encoding: .utf8)
let pages = ["index","pre-algebra","algebra-1","geometry","algebra-2","trigonometry","precalculus","calculus-1","chemistry","biology","physics","math","science","privacy"]
class Nav: NSObject, WKNavigationDelegate { var done: CheckedContinuation<Void, Never>?; var outside: [String] = []
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { done?.resume(); done = nil }
  func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler d: @escaping (WKNavigationActionPolicy) -> Void) { let h = a.request.url?.host ?? ""; if h == "localhost" { d(.allow) } else { outside.append(a.request.url!.absoluteString); d(.cancel) } } }
@MainActor func run() async {
  let rules = try! await WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "local", encodedContentRuleList: "[{\"trigger\":{\"url-filter\":\"^https?://\",\"unless-domain\":[\"localhost\"]},\"action\":{\"type\":\"block\"}}]")
  var bad = 0, good = 0
  for width in [320, 375, 390, 430, 768, 1440] {
    let c = WKWebViewConfiguration(); c.websiteDataStore = .nonPersistent(); if let r = rules { c.userContentController.add(r) }
    let win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: width, height: 844), styleMask: [.borderless], backing: .buffered, defer: false)
    let w = WKWebView(frame: NSRect(x: 0, y: 0, width: width, height: 844), configuration: c), nav = Nav(); w.navigationDelegate = nav; win.contentView = w; win.orderBack(nil)
    for p in pages {
      await withCheckedContinuation { k in nav.done = k; w.load(URLRequest(url: URL(string: base + p + ".html")!)) }
      let r = (try? await w.callAsyncJavaScript(js, arguments: ["page": p, "width": width], contentWorld: .page)) as? String ?? "script failed"
      if r == "ok" { good += 1 } else { bad += 1; print("FAIL \(p) at \(width): \(r)") }
      if ProcessInfo.processInfo.environment["SHOT"] == "\(p)-\(width)", let i = try? await w.takeSnapshot(configuration: nil), let t = i.tiffRepresentation, let b = NSBitmapImageRep(data: t)?.representation(using: .png, properties: [:]) { try? b.write(to: URL(fileURLWithPath: CommandLine.arguments[3])) }
    }
    win.orderOut(nil)
  }
  print("WebKit: \(good) page and width combinations passed, \(bad) failed"); exit(bad == 0 ? 0 : 1)
}
let app = NSApplication.shared; app.setActivationPolicy(.prohibited); Task { await run() }; app.run()
