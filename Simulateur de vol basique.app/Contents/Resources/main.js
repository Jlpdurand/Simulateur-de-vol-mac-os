ObjC.import('Cocoa');
ObjC.import('WebKit');

ObjC.registerSubclass({
  name: 'SVBAppDelegate',
  superclass: 'NSObject',
  protocols: ['NSApplicationDelegate'],
  methods: {
    'applicationShouldTerminateAfterLastWindowClosed:': {
      types: ['bool', ['id']],
      implementation: function (sender) { return true; }
    }
  }
});

function run(argv) {
  var dir = argv[0];
  var TITLE = 'Simulateur de vol basique';

  try { $.NSProcessInfo.processInfo.processName = TITLE; } catch (e) {}
  var app = $.NSApplication.sharedApplication;
  app.setActivationPolicy($.NSApplicationActivationPolicyRegular);
  var delegate = $.SVBAppDelegate.alloc.init;
  app.delegate = delegate;
  try { app.applicationIconImage = $.NSImage.alloc.initWithContentsOfFile(dir + '/AppIcon.icns'); } catch (e) {}

  function item(title, sel, key, mods) {
    var it = $.NSMenuItem.alloc.initWithTitleActionKeyEquivalent(title, sel, key);
    if (mods) it.keyEquivalentModifierMask = mods;
    return it;
  }
  var mainMenu = $.NSMenu.alloc.init;
  var appItem = $.NSMenuItem.alloc.init;
  mainMenu.addItem(appItem);
  var appMenu = $.NSMenu.alloc.initWithTitle(TITLE);
  appMenu.addItem(item('Masquer ' + TITLE, 'hide:', 'h'));
  appMenu.addItem($.NSMenuItem.separatorItem);
  appMenu.addItem(item('Quitter ' + TITLE, 'terminate:', 'q'));
  appItem.submenu = appMenu;
  var viewItem = $.NSMenuItem.alloc.init;
  mainMenu.addItem(viewItem);
  var viewMenu = $.NSMenu.alloc.initWithTitle('Fenêtre');
  viewMenu.addItem(item('Réduire', 'performMiniaturize:', 'm'));
  viewMenu.addItem(item('Plein écran', 'toggleFullScreen:', 'f', $.NSEventModifierFlagControl | $.NSEventModifierFlagCommand));
  viewItem.submenu = viewMenu;
  app.mainMenu = mainMenu;

  var vis = $.NSScreen.mainScreen.visibleFrame;
  var w = Math.min(1180, vis.size.width - 40), h = Math.min(760, vis.size.height - 40);
  var style = $.NSWindowStyleMaskTitled | $.NSWindowStyleMaskClosable | $.NSWindowStyleMaskMiniaturizable | $.NSWindowStyleMaskResizable;
  var win = $.NSWindow.alloc.initWithContentRectStyleMaskBackingDefer($.NSMakeRect(0, 0, w, h), style, $.NSBackingStoreBuffered, false);
  win.releasedWhenClosed = false;
  win.title = TITLE;
  win.collectionBehavior = 128;
  win.contentMinSize = $.NSMakeSize(480, 360);
  win.backgroundColor = $.NSColor.colorWithSRGBRedGreenBlueAlpha(0.04, 0.07, 0.10, 1);

  var cfg = $.WKWebViewConfiguration.alloc.init;
  var wv = $.WKWebView.alloc.initWithFrameConfiguration($.NSMakeRect(0, 0, w, h), cfg);
  wv.autoresizingMask = 18;
  win.contentView = wv;
  wv.loadFileURLAllowingReadAccessToURL($.NSURL.fileURLWithPath(dir + '/index.html'), $.NSURL.fileURLWithPath(dir));

  win.center;
  app.activateIgnoringOtherApps(true);
  win.makeKeyAndOrderFront(null);
  win.makeFirstResponder(wv);
  app.run;
}
