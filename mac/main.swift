import AppKit
import WebKit

let titre = "Simulateur de gravité"

// MARK: - Schéma simgrav://app/

final class WebSchemeHandler: NSObject, WKURLSchemeHandler {
    private let racine: URL

    init(racine: URL) {
        self.racine = racine.standardizedFileURL
    }

    private static func mime(_ ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js": return "text/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "png": return "image/png"
        case "woff2": return "font/woff2"
        default: return "application/octet-stream"
        }
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }
        var chemin = url.path
        if chemin.isEmpty || chemin == "/" { chemin = "/index.html" }
        let composantes = chemin.split(separator: "/", omittingEmptySubsequences: true)
        var donnees: Data? = nil
        var ext = "html"
        if !composantes.contains("..") {
            var cible = racine
            for c in composantes { cible.appendPathComponent(String(c)) }
            cible = cible.standardizedFileURL
            if cible.path.hasPrefix(racine.path + "/"), let d = try? Data(contentsOf: cible) {
                donnees = d
                ext = cible.pathExtension
            }
        }
        if let d = donnees {
            let rep = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: [
                "Content-Type": WebSchemeHandler.mime(ext),
                "Content-Length": String(d.count),
            ])!
            urlSchemeTask.didReceive(rep)
            urlSchemeTask.didReceive(d)
            urlSchemeTask.didFinish()
        } else {
            let corps = Data("404".utf8)
            let rep = HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: [
                "Content-Type": "text/plain; charset=utf-8",
                "Content-Length": String(corps.count),
            ])!
            urlSchemeTask.didReceive(rep)
            urlSchemeTask.didReceive(corps)
            urlSchemeTask.didFinish()
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        // Réponses synchrones : rien à annuler.
    }
}

// MARK: - Application

// MARK: - Journal : erreurs de la page et du chargement, dans ~/Library/Logs/Simulateur de gravité.log

let journalURL: URL = {
    let d = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0].appendingPathComponent("Logs")
    try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
    return d.appendingPathComponent("Simulateur de gravité.log")
}()

func journal(_ texte: String) {
    let ligne = ISO8601DateFormatter().string(from: Date()) + " " + texte + "\n"
    guard let data = ligne.data(using: .utf8) else { return }
    if let h = try? FileHandle(forWritingTo: journalURL) {
        h.seekToEndOfFile(); h.write(data); try? h.close()
    } else {
        try? data.write(to: journalURL)
    }
}

/* Injecté avant la page : relaie les erreurs JavaScript vers le journal. */
let scriptJournal = """
(()=>{const s=m=>{try{window.webkit.messageHandlers.journal.postMessage(String(m).slice(0,2000))}catch(e){}};
addEventListener('error',e=>s('ERREUR '+e.message+' @'+(e.filename||'')+':'+e.lineno+':'+e.colno+(e.error&&e.error.stack?' | '+e.error.stack:'')));
addEventListener('unhandledrejection',e=>s('PROMESSE '+(e.reason&&(e.reason.stack||e.reason.message)||e.reason)));
const ce=console.error;console.error=(...a)=>{s('console.error '+a.join(' '));ce.apply(console,a)};
const cw=console.warn;console.warn=(...a)=>{s('console.warn '+a.join(' '));cw.apply(console,a)};})();
"""

final class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate, WKScriptMessageHandler {
    var fenetre: NSWindow!
    var webView: WKWebView!
    var termine = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        construireMenus()

        let config = WKWebViewConfiguration()
        config.websiteDataStore = WKWebsiteDataStore.default()
        let web = (Bundle.main.resourceURL ?? URL(fileURLWithPath: "/")).appendingPathComponent("web")
        config.setURLSchemeHandler(WebSchemeHandler(racine: web), forURLScheme: "simgrav")
        config.userContentController.addUserScript(WKUserScript(source: scriptJournal, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.add(self, name: "journal")
        journal("lancement, macOS \(ProcessInfo.processInfo.operatingSystemVersionString)")
        if #available(macOS 12.3, *) {
            config.preferences.isElementFullscreenEnabled = true
        }

        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.autoresizingMask = [.width, .height]
        if #available(macOS 13.3, *) { webView.isInspectable = true }

        let style: NSWindow.StyleMask = [.titled, .closable, .miniaturizable, .resizable]
        fenetre = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 800),
                           styleMask: style, backing: .buffered, defer: false)
        fenetre.title = titre
        fenetre.minSize = NSSize(width: 390, height: 560)
        fenetre.collectionBehavior = [.fullScreenPrimary]
        fenetre.isReleasedWhenClosed = false
        fenetre.contentView = webView
        fenetre.center()
        fenetre.setFrameAutosaveName("FenetrePrincipale")
        fenetre.makeKeyAndOrderFront(nil)
        fenetre.makeFirstResponder(webView)
        NSApp.activate(ignoringOtherApps: true)

        webView.load(URLRequest(url: URL(string: "simgrav://app/index.html")!))
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        journal("page : \(message.body)")
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        journal("ÉCHEC du chargement : \(error.localizedDescription)")
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        journal("ÉCHEC de navigation : \(error.localizedDescription)")
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        journal("page chargée : \(webView.url?.absoluteString ?? "?")")
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
            webView.evaluateJavaScript("JSON.stringify({SIM:!!window.SIM,accueil:!!document.getElementById('home')&&document.getElementById('home').open,scenarios:(document.getElementById('scn')||{options:[]}).options.length,astres:window.SIM&&SIM.w?SIM.w.B.length:-1,bad:window.SIM&&SIM.bad||null})") { r, e in
                journal("état après 3 s : \(r.map { "\($0)" } ?? "") \(e.map { "erreur \($0)" } ?? "")")
            }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard let webView = webView else { return .terminateNow }
        var fait = false
        let fin = {
            if fait { return }
            fait = true
            NSApp.reply(toApplicationShouldTerminate: true)
        }
        webView.evaluateJavaScript("window.dispatchEvent(new Event('pagehide'))") { _, _ in fin() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { fin() }
        return .terminateLater
    }

    // MARK: Menus

    func item(_ titre: String, _ action: Selector?, _ touche: String = "",
              _ masque: NSEvent.ModifierFlags = [.command]) -> NSMenuItem {
        let it = NSMenuItem(title: titre, action: action, keyEquivalent: touche)
        if !touche.isEmpty { it.keyEquivalentModifierMask = masque }
        return it
    }

    func sousMenu(_ titre: String, _ items: [NSMenuItem]) -> NSMenuItem {
        let racine = NSMenuItem(title: titre, action: nil, keyEquivalent: "")
        let m = NSMenu(title: titre)
        items.forEach { m.addItem($0) }
        racine.submenu = m
        return racine
    }

    func construireMenus() {
        let barre = NSMenu()
        let app = sousMenu(titre, [
            item("À propos de \(titre)", #selector(NSApplication.orderFrontStandardAboutPanel(_:))),
            .separator(),
            item("Masquer \(titre)", #selector(NSApplication.hide(_:)), "h"),
            item("Masquer les autres", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]),
            .separator(),
            item("Quitter \(titre)", #selector(NSApplication.terminate(_:)), "q"),
        ])
        let edition = sousMenu("Édition", [
            item("Annuler", Selector(("undo:")), "z"),
            item("Rétablir", Selector(("redo:")), "z", [.command, .shift]),
            .separator(),
            item("Couper", #selector(NSText.cut(_:)), "x"),
            item("Copier", #selector(NSText.copy(_:)), "c"),
            item("Coller", #selector(NSText.paste(_:)), "v"),
            item("Tout sélectionner", #selector(NSText.selectAll(_:)), "a"),
        ])
        let presentation = sousMenu("Présentation", [
            item("Plein écran", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control]),
        ])
        let fen = sousMenu("Fenêtre", [
            item("Réduire", #selector(NSWindow.performMiniaturize(_:)), "m"),
        ])
        [app, edition, presentation, fen].forEach { barre.addItem($0) }
        NSApp.mainMenu = barre
        NSApp.windowsMenu = fen.submenu
    }

    // MARK: Navigation

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if navigationAction.shouldPerformDownload {
            decisionHandler(.download)
            return
        }
        let url = navigationAction.request.url
        let schema = url?.scheme?.lowercased() ?? ""
        switch schema {
        case "http", "https", "mailto":
            if navigationAction.targetFrame?.isMainFrame ?? true, let u = url {
                NSWorkspace.shared.open(u)
                decisionHandler(.cancel)
            } else {
                decisionHandler(.allow)
            }
        default:
            decisionHandler(.allow)
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationResponse: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        decisionHandler(navigationResponse.canShowMIMEType ? .allow : .download)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = navigationAction.request.url, ["http", "https", "mailto"].contains(u.scheme?.lowercased() ?? "") {
            NSWorkspace.shared.open(u)
        }
        return nil
    }

    // MARK: Téléchargements

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let fm = FileManager.default
        guard let dossier = fm.urls(for: .downloadsDirectory, in: .userDomainMask).first else {
            completionHandler(nil)
            return
        }
        var nom = (suggestedFilename as NSString).lastPathComponent
        if nom.isEmpty || nom == "." || nom == ".." { nom = "telechargement" }
        let base = (nom as NSString).deletingPathExtension
        let ext = (nom as NSString).pathExtension
        var cible = dossier.appendingPathComponent(nom)
        var n = 2
        while fm.fileExists(atPath: cible.path) {
            let nouveau = ext.isEmpty ? "\(base) \(n)" : "\(base) \(n).\(ext)"
            cible = dossier.appendingPathComponent(nouveau)
            n += 1
        }
        completionHandler(cible)
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        let a = NSAlert()
        a.messageText = "Le téléchargement a échoué"
        a.informativeText = error.localizedDescription
        a.runModal()
    }

    // MARK: Interface de la page

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let p = NSOpenPanel()
        p.allowsMultipleSelection = parameters.allowsMultipleSelection
        p.canChooseDirectories = false
        p.canChooseFiles = true
        if let f = fenetre {
            p.beginSheetModal(for: f) { r in completionHandler(r == .OK ? p.urls : nil) }
        } else {
            completionHandler(p.runModal() == .OK ? p.urls : nil)
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = NSAlert()
        a.messageText = message
        a.addButton(withTitle: "OK")
        a.runModal()
        completionHandler()
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert()
        a.messageText = message
        a.addButton(withTitle: "OK")
        a.addButton(withTitle: "Annuler")
        completionHandler(a.runModal() == .alertFirstButtonReturn)
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegue = AppDelegate()
app.delegate = delegue
app.run()
