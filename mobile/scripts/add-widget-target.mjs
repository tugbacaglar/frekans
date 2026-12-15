// Xcode projesine ana ekran widget'ını (FrekansWidgetExtension) ekler. Xcode arayüzünde "File > New > Target >
// Widget Extension" ile yapılanın betik hâli; Mac olmadan da yapılabilsin diye. Tekrar çalıştırmak güvenlidir.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, build } from "@bacons/xcode/json";

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "ios", "App", "App.xcodeproj", "project.pbxproj");
const proj = parse(readFileSync(file, "utf8"));
const O = proj.objects;
const projectId = proj.rootObject;
const P = O[projectId];
const appId = P.targets.find((t) => O[t].name === "App");
const app = O[appId];

if (P.targets.some((t) => O[t].name === "FrekansWidgetExtension")) { console.log("Widget hedefi zaten var, değişiklik yok."); process.exit(0); }

// Sabit kimlikler: her çalıştırmada aynı proje dosyası çıksın
let n = 0; const id = () => "F12E5A" + String(++n).padStart(18, "0");
const ref = (path, type, extra = {}) => { const k = id(); O[k] = { isa: "PBXFileReference", lastKnownFileType: type, path, sourceTree: "<group>", ...extra }; return k; };
const bf = (fileRef, settings) => { const k = id(); O[k] = { isa: "PBXBuildFile", fileRef, ...(settings ? { settings } : {}) }; return k; };

// --- dosyalar
const fBridge = ref("WidgetBridgePlugin.swift", "sourcecode.swift");
const fPreview = ref("WidgetPreviewRenderer.swift", "sourcecode.swift");
const fAppEnt = ref("App.entitlements", "text.plist.entitlements");
const fShared = ref("FrekansWidgetShared.swift", "sourcecode.swift");
const fWidget = ref("FrekansWidget.swift", "sourcecode.swift");
const fWPlist = ref("Info.plist", "text.plist.xml");
const fWEnt = ref("FrekansWidget.entitlements", "text.plist.entitlements");
const fAppex = id(); O[fAppex] = { isa: "PBXFileReference", explicitFileType: "wrapper.app-extension", includeInIndex: 0, path: "FrekansWidgetExtension.appex", sourceTree: "BUILT_PRODUCTS_DIR" };

// --- gruplar
const appGroup = O[P.mainGroup].children.find((c) => O[c].path === "App");
O[appGroup].children.push(fBridge, fPreview, fAppEnt);
const gShared = id(); O[gShared] = { isa: "PBXGroup", children: [fShared], path: "Shared", sourceTree: "<group>" };
const gWidget = id(); O[gWidget] = { isa: "PBXGroup", children: [fWidget, fWPlist, fWEnt], path: "FrekansWidget", sourceTree: "<group>" };
O[P.mainGroup].children.splice(1, 0, gShared, gWidget);
O[P.productRefGroup].children.push(fAppex);

// --- uygulama hedefi: yeni Swift dosyaları + ortak dosya
const appSources = app.buildPhases.find((p) => O[p].isa === "PBXSourcesBuildPhase");
O[appSources].files.push(bf(fBridge), bf(fPreview), bf(fShared));

// --- widget hedefi
const phase = (isa, files = []) => { const k = id(); O[k] = { isa, buildActionMask: 2147483647, files, runOnlyForDeploymentPostprocessing: 0 }; return k; };
const wSources = phase("PBXSourcesBuildPhase", [bf(fShared), bf(fWidget)]);
const wFrameworks = phase("PBXFrameworksBuildPhase");
const wResources = phase("PBXResourcesBuildPhase");
const wSettings = (debug) => ({
  CODE_SIGN_ENTITLEMENTS: "FrekansWidget/FrekansWidget.entitlements",
  CODE_SIGN_STYLE: "Automatic",
  CURRENT_PROJECT_VERSION: 1,
  INFOPLIST_FILE: "FrekansWidget/Info.plist",
  IPHONEOS_DEPLOYMENT_TARGET: "17.0",
  LD_RUNPATH_SEARCH_PATHS: ["$(inherited)", "@executable_path/Frameworks", "@executable_path/../../Frameworks"],
  MARKETING_VERSION: "1.0",
  PRODUCT_BUNDLE_IDENTIFIER: "com.tugbacaglar.frekans.widget",
  PRODUCT_NAME: "$(TARGET_NAME)",
  SKIP_INSTALL: "YES",
  SWIFT_ACTIVE_COMPILATION_CONDITIONS: debug ? "DEBUG" : "",
  SWIFT_VERSION: "5.0",
  TARGETED_DEVICE_FAMILY: 1,
});
const cDebug = id(); O[cDebug] = { isa: "XCBuildConfiguration", buildSettings: wSettings(true), name: "Debug" };
const cRelease = id(); O[cRelease] = { isa: "XCBuildConfiguration", buildSettings: wSettings(false), name: "Release" };
const cList = id(); O[cList] = { isa: "XCConfigurationList", buildConfigurations: [cDebug, cRelease], defaultConfigurationIsVisible: 0, defaultConfigurationName: "Release" };
const wTarget = id(); O[wTarget] = {
  isa: "PBXNativeTarget", buildConfigurationList: cList, buildPhases: [wSources, wFrameworks, wResources], buildRules: [], dependencies: [],
  name: "FrekansWidgetExtension", productName: "FrekansWidgetExtension", productReference: fAppex, productType: "com.apple.product-type.app-extension",
};
P.targets.push(wTarget);
P.attributes.TargetAttributes[wTarget] = { CreatedOnToolsVersion: "16.0" };

// --- uygulama widget'ı içine gömsün ve önce onu derlesin
const embed = id(); O[embed] = { isa: "PBXCopyFilesBuildPhase", buildActionMask: 2147483647, dstPath: "", dstSubfolderSpec: 13, files: [bf(fAppex, { ATTRIBUTES: ["RemoveHeadersOnCopy"] })], name: "Embed Foundation Extensions", runOnlyForDeploymentPostprocessing: 0 };
app.buildPhases.push(embed);
const proxy = id(); O[proxy] = { isa: "PBXContainerItemProxy", containerPortal: projectId, proxyType: 1, remoteGlobalIDString: wTarget, remoteInfo: "FrekansWidgetExtension" };
const dep = id(); O[dep] = { isa: "PBXTargetDependency", target: wTarget, targetProxy: proxy };
app.dependencies.push(dep);

// --- uygulama da App Group'a bağlı olsun
for (const c of O[app.buildConfigurationList].buildConfigurations) O[c].buildSettings.CODE_SIGN_ENTITLEMENTS = "App/App.entitlements";

writeFileSync(file, build(proj));
console.log("Widget hedefi eklendi:", file);
