"""App Store ekran görüntülerini çerçeveler: üstte Türkçe başlık, altta yuvarlatılmış ekran.
Kullanım: python3 cerceve.py <ham_klasör> <çıktı_klasörü>
Ham klasör: Codemagic "App Store ekran görüntüleri" akışının magaza/ klasörü.
Çıktı: 1320x2868 (6.9") PNG, App Store Connect'e doğrudan yüklenebilir."""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1320, 2868
BG_TOP, BG_BOT = (61, 16, 64), (26, 6, 32)
PINK = (255, 79, 143)

SAHNELER = [
    ("1-ana-sayfa.png", "Bugün nasıl", "hissediyorsun?", "Birkaç cümle yaz; duygularını telefonun içinde bulalım."),
    ("2-sonuc.png", "Duyguların,", "bir frekansa dönüşsün", "Duygu belirtmediysen duygu uydurmayız."),
    ("3-aura.png", "15 mitolojik", "aura kartı", "Kintsugi'den Kızılelma'ya; seninki yazdığın duyguya göre."),
    ("4-gunluk.png", "Sana neler", "iyi geliyor?", "Günlüğün, kendi kayıtlarından eğilimleri gösterir."),
    ("5-oneriler.png", "Kendine", "iyi bak", "Araştırmalara dayanan küçük adımlar."),
]

def font(size, bold=True):
    # Türkçe harfler (ğ, ş, ı, İ) için tam Inter gerekir; sitedeki woff2 dosyaları bölünmüş olduğu için sistemdekini kullanırız
    for p in (["/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf", "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", "/usr/share/fonts/opentype/inter/Inter-Bold.otf"] if bold
              else ["/usr/share/fonts/opentype/inter/Inter-Medium.otf", "/usr/share/fonts/opentype/inter/Inter-Regular.otf"]):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", size)

def background():
    bg = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(bg)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(BG_TOP[i] * (1 - t) + BG_BOT[i] * t) for i in range(3)))
    glow = Image.new("RGB", (W, H), (0, 0, 0)); ImageDraw.Draw(glow).ellipse([W * 0.1, 260, W * 0.9, 1100], fill=(120, 30, 90))
    return Image.blend(bg, glow.filter(ImageFilter.GaussianBlur(220)), 0.35)

def frame(raw, l1, l2, sub):
    img = background(); d = ImageDraw.Draw(img)
    f1, f2 = font(104), font(44, bold=False)
    d.text((W / 2, 250), l1, font=f1, fill="white", anchor="mm")
    d.text((W / 2, 372), l2, font=f1, fill=PINK, anchor="mm")
    d.text((W / 2, 492), sub, font=f2, fill=(240, 215, 230), anchor="mm")
    shot = Image.open(raw).convert("RGB")
    sw = 1080; sh = int(shot.height * sw / shot.width)
    shot = shot.resize((sw, sh), Image.LANCZOS)
    top = 600; vis = min(sh, H - top + 120)
    shot = shot.crop((0, 0, sw, vis))
    mask = Image.new("L", shot.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, sw, vis + 200], radius=90, fill=255)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(shadow).rounded_rectangle([(W - sw) / 2, top + 30, (W + sw) / 2, H + 200], radius=90, fill=(0, 0, 0, 150))
    img = Image.alpha_composite(img.convert("RGBA"), shadow.filter(ImageFilter.GaussianBlur(40))).convert("RGB")
    img.paste(shot, ((W - sw) // 2, top), mask)
    return img

def widget_page(src):
    img = background(); d = ImageDraw.Draw(img)
    f1, f2 = font(104), font(44, bold=False)
    d.text((W / 2, 250), "Günün aura kartı", font=f1, fill="white", anchor="mm")
    d.text((W / 2, 372), "ana ekranında", font=f1, fill=PINK, anchor="mm")
    d.text((W / 2, 492), "Küçük, orta ve büyük widget.", font=f2, fill=(240, 215, 230), anchor="mm")
    def put(name, x, y, w):
        p = os.path.join(src, name)
        if not os.path.exists(p): return 0
        im = Image.open(p).convert("RGBA"); h = int(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
        img.paste(im, (int(x), int(y)), im); return h
    h1 = put("widget-kucuk.png", 160, 680, 480)
    put("widget-bos-kucuk.png", 680, 680, 480)
    h2 = put("widget-orta.png", 160, 680 + h1 + 60, 1000)
    put("widget-buyuk.png", (W - 760) / 2, 680 + h1 + h2 + 120, 760)
    return img

if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
    for i, (f, a, b, s) in enumerate(SAHNELER, 1):
        p = os.path.join(src, f)
        if os.path.exists(p): frame(p, a, b, s).save(os.path.join(out, f"{i}-{f.split('-', 1)[1]}")); print("hazır:", f)
        else: print("yok:", f)
    if os.path.exists(os.path.join(src, "widget-orta.png")): widget_page(src).save(os.path.join(out, "6-widget.png")); print("hazır: widget")
