"""Madani STEM Lab — short maths/science films drawn with Manim.
Silent (no music); on the films page each ayah card pauses for Sheikh al-Husary's recitation.
Render: manim -qm films.py SizeScale LightTravel Biruni Algebra"""
from manim import *
import json, math

config.background_color = "#0b0a2a"
BN, AR = "Baloo Da 2", "Amiri"
GOLD, CREAM, TEAL, INK, SKY = "#ffc531", "#fbf3df", "#25c4a0", "#1d1a4a", "#7fd0ff"
AYAT = json.load(open("ayat.json"))
CUES = {}
try:
    CUES = json.load(open("cues.json"))
except Exception:
    pass


def bnum(s):
    return str(s).translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))


class Base(Scene):
    key = ""

    def cap(self, bn, en, wait=0.0, keep=False):
        """Bilingual caption at the bottom (Bangla first)."""
        b = Text(bn, font=BN, font_size=30, color=WHITE)
        e = Text(en, font=BN, font_size=22, color="#c9c4ee")
        g = VGroup(b, e).arrange(DOWN, buff=0.12)
        if g.width > 12.6:
            g.scale_to_fit_width(12.6)
        g.to_edge(DOWN, buff=0.35)
        bg = RoundedRectangle(corner_radius=0.25, width=g.width + 0.6, height=g.height + 0.35,
                              fill_color="#1d1a4a", fill_opacity=0.85, stroke_width=0).move_to(g)
        grp = VGroup(bg, g)
        if getattr(self, "_cap", None) is not None:
            self.play(FadeOut(self._cap, run_time=0.3), FadeIn(grp, run_time=0.4))
        else:
            self.play(FadeIn(grp, run_time=0.4))
        self._cap = grp
        if wait:
            self.wait(wait)
        return grp

    def drop_cap(self):
        if getattr(self, "_cap", None) is not None:
            self.play(FadeOut(self._cap, run_time=0.3))
            self._cap = None

    def title(self, bn, en, sub_bn="", sub_en=""):
        t1 = Text(bn, font=BN, font_size=64, color=GOLD, weight=BOLD)
        t2 = Text(en, font=BN, font_size=34, color=WHITE)
        g = VGroup(t1, t2).arrange(DOWN, buff=0.2)
        brand = Text("Madani STEM Lab · Little Madanians", font=BN, font_size=20, color="#9a96c8").to_edge(UP, buff=0.4)
        self.play(FadeIn(brand), Write(t1, run_time=1.2), FadeIn(t2, shift=UP * 0.2))
        self.wait(1.6)
        self.play(FadeOut(g), FadeOut(brand))

    def ayah(self, ref, sura_bn, sura_en, ref_txt, hold=7.0):
        a = AYAT[ref]
        self.clear()
        head = Text(f"{sura_en} {ref_txt}", font=BN, font_size=24, color="#b07a10")
        ar = Text(a["ar"], font=AR, font_size=40, color="#1f5a4a")
        if ar.width > 11.2:
            ar.scale_to_fit_width(11.2)
        en = Paragraph(*wrap(a["en"], 70), font=BN, font_size=22, color=INK, alignment="center", line_spacing=0.6)
        sub = Text(f"{sura_bn} {bnum(ref_txt)}", font=BN, font_size=22, color="#8a5a10")
        body = VGroup(head, ar, en, sub).arrange(DOWN, buff=0.32)
        card = RoundedRectangle(corner_radius=0.3, width=max(body.width + 1.0, 9), height=body.height + 0.9,
                                fill_color=CREAM, fill_opacity=1, stroke_color=GOLD, stroke_width=3).move_to(body)
        top = Text("কুরআন থেকে · From the Quran", font=BN, font_size=26, color=GOLD).next_to(card, UP, buff=0.3)
        note = Text("Recitation on the films page: Sheikh Mahmoud Khalil al-Husary · English: Saheeh International",
                    font=BN, font_size=15, color="#8a86b8").to_edge(DOWN, buff=0.25)
        self.play(FadeIn(card, scale=0.95), FadeIn(top), run_time=0.6)
        if not getattr(self, "_cued", False):
            CUES[self.key] = []
            self._cued = True
        CUES.setdefault(self.key, []).append(round(self.renderer.time + 0.6, 2))
        self.play(FadeIn(body, shift=UP * 0.1), FadeIn(note), run_time=0.8)
        self.wait(hold)
        self.play(FadeOut(Group(*self.mobjects)), run_time=0.8)
        json.dump(CUES, open("cues.json", "w"), indent=1)


def wrap(s, n):
    words, lines, cur = s.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > n:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    lines.append(cur)
    return lines


def ball(r, color, sheen=True):
    c = Circle(radius=r, fill_color=color, fill_opacity=1, stroke_width=0)
    if sheen and r > 0.05:
        c.set_sheen(-0.35, DR)
    return c


def glow(r, color):
    g = VGroup(*[Circle(radius=r * k, fill_color=color, fill_opacity=0.10, stroke_width=0) for k in (1.6, 1.35, 1.15)])
    return VGroup(g, ball(r, color, False))


# ---------------------------------------------------------------- 1. How big is it?
OBJ = [  # name bn, name en, diameter km, colour, kind, "how many times the one before"
    ("চাঁদ", "The Moon", 3474, "#a8a8a8", "p", None),
    ("পৃথিবী", "Earth", 12742, "#3a8ad8", "p", "3.7"),
    ("বৃহস্পতি", "Jupiter", 139820, "#d8a878", "p", "11"),
    ("সূর্য", "The Sun", 1392700, "#ffc531", "s", "10"),
    ("লুব্ধক", "Sirius", 1392700 * 1.71, "#dfe8ff", "s", "1.7"),
    ("স্বাতী", "Arcturus", 1392700 * 25.4, "#ffa860", "s", "15"),
    ("রাইজেল", "Rigel", 1392700 * 79, "#9ab8ff", "s", "3"),
    ("আর্দ্রা", "Betelgeuse", 1392700 * 764, "#ff6a4a", "s", "10"),
]


class SizeScale(Base):
    key = "how-big"

    def mk(self, i, r):
        n_bn, n_en, d, c, kind, _ = OBJ[i]
        o = glow(r, c) if kind == "s" else ball(r, c)
        if n_en == "Earth" and r > 0.3:
            land = VGroup(*[Ellipse(width=r * w, height=r * h, fill_color="#4aa86a", fill_opacity=0.9, stroke_width=0)
                            .move_to(o.get_center() + r * np.array([x, y, 0])) for w, h, x, y in
                            [(0.7, 0.5, -0.3, 0.3), (0.5, 0.8, 0.35, -0.1), (0.3, 0.25, -0.2, -0.5)]])
            o = VGroup(o, land)
        if n_en == "Jupiter" and r > 0.3:
            bands = VGroup(*[Rectangle(width=2 * r * math.sqrt(max(0, 1 - y * y)), height=r * 0.12, fill_color="#b8784a",
                                       fill_opacity=0.7, stroke_width=0).move_to(o.get_center() + UP * r * y) for y in (-0.5, -0.15, 0.25, 0.55)])
            o = VGroup(o, bands)
        return o

    def construct(self):
        self.title("কত বড়?", "How big is it?")
        R = 1.75
        centre = RIGHT * 2.4 + UP * 0.75
        cur = self.mk(0, R).move_to(centre)
        lab = self.label(0, cur)
        self.play(GrowFromCenter(cur), FadeIn(lab))
        self.cap("শুরু করি চাঁদ দিয়ে — চওড়ায় ৩,৪৭৪ কিমি।", "Let's start with the Moon — 3,474 km across.", wait=1.6)
        lines = {1: ("পৃথিবী চাঁদের প্রায় ৪ গুণ চওড়া।", "Earth is nearly 4 times as wide as the Moon."),
                 2: ("বৃহস্পতিতে ১১টা পৃথিবী পাশাপাশি ধরে।", "11 Earths fit across Jupiter."),
                 3: ("সূর্য ১০৯টা পৃথিবীর সমান চওড়া!", "The Sun is 109 Earths wide!"),
                 4: ("লুব্ধক সূর্যের চেয়ে একটু বড়।", "Sirius is a little bigger than the Sun."),
                 5: ("স্বাতী (আর্কটুরাস) সূর্যের প্রায় ২৫ গুণ।", "Arcturus is about 25 times the Sun."),
                 6: ("রাইজেল সূর্যের প্রায় ৮০ গুণ।", "Rigel is about 80 times the Sun."),
                 7: ("আর্দ্রা সূর্যের প্রায় ৭০০–১,০০০ গুণ! সূর্য এখানে একটা বিন্দুও না।", "Betelgeuse is about 700–1,000 times the Sun! The Sun is not even a dot here.")}
        for i in range(1, len(OBJ)):
            ratio = OBJ[i - 1][2] / OBJ[i][2]
            small_r = R * ratio
            new = self.mk(i, R).move_to(centre)
            target_prev = self.mk(i - 1, max(small_r, 0.012)).move_to(centre + LEFT * (R + max(small_r, 0.012) + 0.5) + DOWN * (R - max(small_r, 0.012)))
            new_lab = self.label(i, new)
            prev_lab = self.label(i - 1, target_prev, small=True)
            self.play(Transform(cur, target_prev), Transform(lab, prev_lab), GrowFromCenter(new), FadeIn(new_lab), run_time=1.8)
            self.cap(*lines[i], wait=1.6)
            self.play(FadeOut(cur), FadeOut(lab), run_time=0.4)
            cur, lab = new, new_lab
        self.play(FadeOut(cur), FadeOut(lab))
        self.drop_cap()
        # powers-of-ten ruler: a logarithmic scale
        line = NumberLine(x_range=[3, 24, 1], length=12.2, include_numbers=False, color="#9a96c8").shift(DOWN * 0.4)
        ticks = VGroup(*[MathTex(f"10^{{{k}}}", font_size=26, color="#c9c4ee").next_to(line.n2p(k), DOWN, buff=0.18) for k in range(3, 25, 3)])
        unit = Text("km", font=BN, font_size=22, color="#c9c4ee").next_to(line, RIGHT, buff=0.15)
        self.play(Create(line), FadeIn(ticks), FadeIn(unit))
        self.cap("এই রুলারে ডানে প্রতি এক ঘর মানে ১০ গুণ বড়!", "On this ruler, each step to the right means 10 times bigger!", wait=1.0)
        marks = [("চাঁদ", "Moon", 3474, "#a8a8a8"), ("পৃথিবী", "Earth", 12742, "#3a8ad8"), ("সূর্য", "Sun", 1.39e6, GOLD),
                 ("আর্দ্রা", "Betelgeuse", 1.06e9, "#ff6a4a"), ("সৌরজগৎ", "Solar System", 9e9, SKY),
                 ("মিল্কিওয়ে", "Milky Way", 9.46e17, "#bcd8ff"), ("মহাবিশ্ব", "Universe", 8.8e23, "#d8a8ff")]
        dots = VGroup()
        for k, (b, e, d, c) in enumerate(marks):
            p = line.n2p(math.log10(d))
            dot = Dot(p, radius=0.11, color=c)
            tier = (0.35, 1.05, 1.75)[k % 3]
            t = VGroup(Text(b, font=BN, font_size=19, color=c), Text(e, font=BN, font_size=14, color=c)).arrange(DOWN, buff=0.03).move_to(p + UP * (tier + 0.35))
            lead = Line(p + UP * 0.12, t.get_bottom() + DOWN * 0.05, stroke_width=1.5, color=c, stroke_opacity=0.6)
            dots.add(VGroup(dot, lead, t))
            self.play(FadeIn(dot, scale=2), Create(lead), FadeIn(t), run_time=0.55)
        self.cap("চাঁদ থেকে পুরো মহাবিশ্ব — প্রায় ২০ ঘর, মানে ১০ দিয়ে প্রায় ২০ বার গুণ!", "From the Moon to the whole universe — about 20 steps: ×10 about 20 times!", wait=3.0)
        self.drop_cap()
        self.ayah("40:57", "সূরা গাফির", "Surah Ghafir", "40:57")

    def label(self, i, mob, small=False):
        n_bn, n_en = OBJ[i][0], OBJ[i][1]
        t = VGroup(Text(n_bn, font=BN, font_size=22 if small else 34, color=WHITE),
                   Text(n_en, font=BN, font_size=16 if small else 22, color="#c9c4ee")).arrange(DOWN, buff=0.05)
        return t.next_to(mob, DOWN, buff=0.12) if small else t.next_to(mob, RIGHT, buff=0.35)


# ---------------------------------------------------------------- 2. Light from the past
class LightTravel(Base):
    key = "light-past"

    def construct(self):
        self.title("আলো: অতীতের বার্তা", "Light: messages from the past")
        earth = ball(1.3, "#3a8ad8")
        self.play(GrowFromCenter(earth))
        self.cap("আলো প্রতি সেকেন্ডে ৩ লক্ষ কিমি যায় — সবচেয়ে দ্রুত!", "Light travels 300,000 km every second — nothing is faster!", wait=0.5)
        orbit = Circle(radius=1.6, stroke_color=GOLD, stroke_opacity=0.35)
        photon = Dot(radius=0.09, color=GOLD).move_to(orbit.point_from_proportion(0))
        laps = ValueTracker(0)
        photon.add_updater(lambda m: m.move_to(orbit.point_from_proportion(laps.get_value() % 1)))
        counter = always_redraw(lambda: Text(f"{laps.get_value():.1f} × ", font=BN, font_size=34, color=GOLD).to_corner(UR, buff=0.6))
        slow = Text("ধীর করে দেখানো · slowed down", font=BN, font_size=18, color="#9a96c8").to_corner(UL, buff=0.5)
        self.play(Create(orbit), FadeIn(photon), FadeIn(counter), FadeIn(slow))
        self.play(laps.animate.set_value(7.5), run_time=5, rate_func=linear)
        self.cap("১ সেকেন্ডে পৃথিবীর চারপাশে প্রায় সাড়ে ৭ বার!", "In 1 second: about 7½ times around the Earth!", wait=1.2)
        photon.clear_updaters()
        self.play(FadeOut(VGroup(earth, orbit, photon, counter, slow)))
        # logarithmic time line
        line = NumberLine(x_range=[0, 18, 1], length=11.4, color="#9a96c8").shift(DOWN * 0.3 + RIGHT * 0.75)
        tk = [(0, "১ সে.", "1 s"), (math.log10(3600), "১ ঘণ্টা", "1 hr"), (math.log10(3.156e7), "১ বছর", "1 yr"),
              (math.log10(3.156e10), "১ হাজার বছর", "1,000 yr"), (math.log10(3.156e13), "১০ লক্ষ বছর", "1 million yr"),
              (math.log10(3.156e16), "১০০ কোটি বছর", "1 billion yr")]
        tks = VGroup(*[VGroup(Text(b, font=BN, font_size=16, color="#c9c4ee"), Text(e, font=BN, font_size=13, color="#8a86b8"))
                       .arrange(DOWN, buff=0.03).next_to(line.n2p(x), DOWN, buff=0.15) for x, b, e in tk])
        hdr = Text("আলোর পথ চলার সময় (প্রতি ঘরে ১০ গুণ) · light travel time (×10 each step)", font=BN, font_size=18, color="#9a96c8").next_to(line, UP, buff=1.9)
        me = VGroup(Text("আমরা · us", font=BN, font_size=16), ball(0.22, "#3a8ad8")).arrange(DOWN, buff=0.08).next_to(line.n2p(0) + UP * 0.5, LEFT, buff=0.3)
        self.play(Create(line), FadeIn(tks), FadeIn(hdr), FadeIn(me))
        src = [("চাঁদ", "Moon", 1.28, "#a8a8a8", "১.৩ সেকেন্ড আগে", "1.3 seconds ago"),
               ("সূর্য", "Sun", 499, GOLD, "৮ মিনিট ২০ সেকেন্ড আগে", "8 min 20 s ago"),
               ("লুব্ধক", "Sirius", 8.6 * 3.156e7, "#dfe8ff", "৮.৬ বছর আগে", "8.6 years ago"),
               ("অ্যান্ড্রোমিডা", "Andromeda", 2.5e6 * 3.156e7, "#bcd8ff", "২৫ লক্ষ বছর আগে", "2.5 million years ago"),
               ("দূরের শিশু ছায়াপথ", "a baby galaxy", 1.35e10 * 3.156e7, "#ff8a6a", "প্রায় ১,৩৫০ কোটি বছর আগে", "about 13.5 billion years ago")]
        for k, (b, e, s, c, ab, ae) in enumerate(src):
            p = line.n2p(math.log10(s))
            dot = Dot(p + UP * 0.5, radius=0.13, color=c)
            nm = VGroup(Text(b, font=BN, font_size=17, color=c), Text(e, font=BN, font_size=13, color=c)).arrange(DOWN, buff=0.02).next_to(dot, UP, buff=0.12 + (k % 2) * 0.45)
            self.play(FadeIn(dot, scale=2), FadeIn(nm), run_time=0.5)
            ph = Dot(dot.get_center(), radius=0.07, color=GOLD)
            tail = TracedPath(ph.get_center, stroke_color=GOLD, stroke_width=3, dissipating_time=0.6)
            self.add(tail, ph)
            self.play(ph.animate.move_to(line.n2p(0) + UP * 0.5), run_time=1.4, rate_func=smooth)
            self.remove(ph, tail)
            self.cap(f"{b}-এর যে আলো আজ দেখি, তা রওনা দিয়েছিল {ab}।", f"The light we see from {e} today set off {ae}.", wait=1.4)
        self.cap("যত দূরে তাকাই, তত অতীতে তাকাই — তত তরুণ মহাবিশ্ব দেখি!", "The farther we look, the further back in time we see — a younger universe!", wait=3.0)
        self.drop_cap()
        self.ayah("86:1-3", "সূরা আত-তারিক", "Surah At-Tariq", "86:1–3")


# ---------------------------------------------------------------- 3. al-Biruni measures the Earth
class Biruni(Base):
    key = "biruni"

    def construct(self):
        self.title("আল-বিরুনি পৃথিবী মাপলেন", "How al-Biruni measured the Earth", )
        O = DOWN * 3.9 + LEFT * 2.2
        R = 3.9
        h = 1.2
        earth = Circle(radius=R, stroke_color=TEAL, stroke_width=4, fill_color="#123a3a", fill_opacity=0.6).move_to(O)
        P = O + UP * (R + h)
        mtn = Polygon(O + UP * R + LEFT * 0.9, P, O + UP * R + RIGHT * 0.9, fill_color="#8a6a4a", fill_opacity=1, stroke_width=0)
        self.play(Create(earth), FadeIn(mtn))
        self.cap("প্রায় ১,০০০ বছর আগে আল-বিরুনি একটা পাহাড় আর ত্রিভুজের হিসাব দিয়ে পৃথিবীর মাপ বের করেন।", "About 1,000 years ago al-Biruni found the size of the Earth with a mountain and triangle maths.", wait=1.6)
        phi = math.acos(R / (R + h))
        T = O + R * np.array([math.sin(phi), math.cos(phi), 0])
        flat = DashedLine(P, P + RIGHT * 4.2, color=WHITE)
        sight = Line(P, P + (T - P) * 1.35, color=GOLD, stroke_width=4)
        self.play(Create(flat))
        self.cap("চূড়া থেকে সোজা সমান রেখা…", "From the top, a perfectly flat line…", wait=0.6)
        self.play(Create(sight))
        self.cap("…কিন্তু দিগন্ত একটু নিচে! এই ছোট্ট কোণটার নাম θ।", "…but the horizon is a little lower! Call this small angle θ.", wait=0.5)
        ang = Angle(flat, sight, radius=1.0, quadrant=(1, 1), other_angle=True, color=GOLD)
        th = MathTex(r"\theta", color=GOLD, font_size=40).move_to(P + RIGHT * 1.25 + DOWN * 0.22)
        self.play(Create(ang), FadeIn(th))
        self.wait(1)
        r1 = Line(O, T, color=SKY, stroke_width=4)
        r2 = Line(O, P, color="#ff8a3d", stroke_width=4)
        lR = MathTex("R", color=SKY, font_size=38).move_to((O + T) / 2 + RIGHT * 0.3)
        lRh = MathTex("R+h", color="#ff8a3d", font_size=38).move_to((O + P) / 2 + LEFT * 0.6)
        ra = RightAngle(Line(T, O), Line(T, P), length=0.3, color=WHITE)
        self.play(Create(r1), Create(r2), FadeIn(lR), FadeIn(lRh), Create(ra))
        ang2 = Angle(r2, r1, radius=0.8, color=GOLD)
        th2 = MathTex(r"\theta", color=GOLD, font_size=34).move_to(O + UP * 1.1 + RIGHT * 0.22)
        self.play(Create(ang2), FadeIn(th2))
        self.cap("পৃথিবীর কেন্দ্রেও ঠিক একই কোণ θ — আর দিগন্তে একটা সমকোণ!", "The same angle θ appears at Earth's centre — and there is a right angle at the horizon!", wait=1.6)
        f1 = MathTex(r"\cos\theta=\frac{R}{R+h}", font_size=48).to_corner(UR, buff=0.6)
        f2 = MathTex(r"R=\frac{h\,\cos\theta}{1-\cos\theta}", font_size=48, color=GOLD).next_to(f1, DOWN, buff=0.5)
        self.play(Write(f1))
        self.wait(1.2)
        self.play(TransformFromCopy(f1, f2))
        self.cap("পাহাড়ের উচ্চতা h আর কোণ θ জানলেই পৃথিবীর ব্যাসার্ধ R পাওয়া যায়!", "Know the mountain height h and the angle θ, and you get Earth's radius R!", wait=2.0)
        note = Text("ছবিটা অনেক বড় করে আঁকা — আসল কোণ আধা ডিগ্রিরও কম\nDrawn much bigger — the real angle was less than half a degree", font=BN, font_size=18, color="#9a96c8", line_spacing=0.7).to_corner(UL, buff=0.4)
        self.play(FadeIn(note))
        res = VGroup(Text("আল-বিরুনি: প্রায় ৬,৩৪০ কিমি", font=BN, font_size=30, color=GOLD),
                     Text("al-Biruni: about 6,340 km", font=BN, font_size=22, color=GOLD),
                     Text("আজকের মাপ: ৬,৩৭১ কিমি", font=BN, font_size=30, color=SKY),
                     Text("today: 6,371 km", font=BN, font_size=22, color=SKY)).arrange(DOWN, buff=0.1).next_to(f2, DOWN, buff=0.5).to_edge(RIGHT, buff=0.5)
        self.play(FadeIn(res, shift=UP * 0.2))
        self.cap("মাত্র প্রায় ৩০ কিমির পার্থক্য — কোনো আধুনিক যন্ত্র ছাড়াই!", "Only about 30 km apart — without any modern instruments!", wait=3.0)
        self.drop_cap()
        self.ayah("3:190", "সূরা আলে ইমরান", "Surah Ali 'Imran", "3:190")


# ---------------------------------------------------------------- 4. Balancing like al-Khwarizmi
class Algebra(Base):
    key = "algebra"

    def scale(self):
        base = Triangle(fill_color="#8a5a32", fill_opacity=1, stroke_width=0).scale(0.5).shift(DOWN * 1.9)
        post = Rectangle(width=0.18, height=2.2, fill_color="#8a5a32", fill_opacity=1, stroke_width=0).shift(DOWN * 0.7)
        beam = Rectangle(width=8, height=0.16, fill_color="#b07a10", fill_opacity=1, stroke_width=0).shift(UP * 0.45)
        pans = VGroup(*[Line(LEFT * 1.3, RIGHT * 1.3, stroke_width=8, color=GOLD).shift(UP * -0.6 + RIGHT * s * 3.4) for s in (-1, 1)])
        strings = VGroup(*[VGroup(Line(UP * 0.45 + RIGHT * s * 3.4, UP * -0.6 + RIGHT * (s * 3.4 - 1.2), stroke_width=1.5, stroke_opacity=0.45),
                                  Line(UP * 0.45 + RIGHT * s * 3.4, UP * -0.6 + RIGHT * (s * 3.4 + 1.2), stroke_width=1.5, stroke_opacity=0.45)) for s in (-1, 1)])
        return VGroup(base, post, beam, pans, strings)

    def stack(self, nx, nw, side):
        items = VGroup()
        for _ in range(nx):
            items.add(VGroup(Square(0.55, fill_color="#9a5ae8", fill_opacity=1, stroke_color=WHITE, stroke_width=2), MathTex("x", font_size=30)))
        for _ in range(nw):
            items.add(Square(0.45, fill_color="#ff8a3d", fill_opacity=1, stroke_width=0))
        items.arrange_in_grid(cols=4, buff=0.08, cell_alignment=DOWN)
        return items.next_to(UP * -0.6 + RIGHT * side * 3.4, UP, buff=0.05)

    def construct(self):
        self.title("আল-খাওয়ারিজমির দাঁড়িপাল্লা", "Balancing like al-Khwarizmi")
        sc = self.scale()
        self.play(FadeIn(sc))
        L, Rr = self.stack(1, 3, -1), self.stack(0, 7, 1)
        eq = MathTex("x", "+", "3", "=", "7", font_size=64).to_edge(UP, buff=0.7)
        self.play(FadeIn(L), FadeIn(Rr), Write(eq))
        self.cap("দাঁড়িপাল্লা সমান — তাই দুই পাশের ওজন সমান। বেগুনি বাক্সে কত?", "The balance is level, so both sides weigh the same. What is in the purple box?", wait=1.6)
        self.cap("আল-জাবর: দুই পাশ থেকে একই জিনিস সরাও — সমান থাকবে!", "Al-jabr: take the same away from both sides — it stays level!", wait=0.6)
        eq2 = MathTex("x", "+", "3", "-3", "=", "7", "-3", font_size=64).to_edge(UP, buff=0.7)
        eq2[3].set_color(RED)
        eq2[6].set_color(RED)
        self.play(TransformMatchingTex(eq, eq2))
        self.play(*[FadeOut(L[k], shift=UP) for k in (1, 2, 3)], *[FadeOut(Rr[k], shift=UP) for k in (0, 1, 2)], run_time=1.2)
        eq3 = MathTex("x", "=", "4", font_size=72, color=GOLD).to_edge(UP, buff=0.7)
        self.play(TransformMatchingTex(eq2, eq3))
        self.cap("x = ৪! অজানা সংখ্যাটা পাওয়া গেল।", "x = 4! We found the unknown number.", wait=1.6)
        self.play(FadeOut(VGroup(L[0], *[Rr[k] for k in (3, 4, 5, 6)], eq3)))
        L, Rr = self.stack(2, 2, -1), self.stack(0, 8, 1)
        eq = MathTex("2x", "+", "2", "=", "8", font_size=64).to_edge(UP, buff=0.7)
        self.play(FadeIn(L), FadeIn(Rr), Write(eq))
        self.cap("আরেকটা: দুইটা x আর ২টা ওজন = ৮টা ওজন।", "Another: two x boxes and 2 weights = 8 weights.", wait=1.0)
        eq2 = MathTex("2x", "=", "6", font_size=64).to_edge(UP, buff=0.7)
        self.play(*[FadeOut(L[k], shift=UP) for k in (2, 3)], *[FadeOut(Rr[k], shift=UP) for k in (0, 1)], TransformMatchingTex(eq, eq2), run_time=1.3)
        self.cap("দুই পাশ থেকে ২টা সরালাম। এবার দুই পাশ অর্ধেক করি।", "Took 2 from both sides. Now halve both sides.", wait=0.8)
        eq3 = MathTex("x", "=", "3", font_size=72, color=GOLD).to_edge(UP, buff=0.7)
        self.play(FadeOut(L[1], shift=UP), *[FadeOut(Rr[k], shift=UP) for k in (2, 3, 4)], TransformMatchingTex(eq2, eq3), run_time=1.3)
        self.cap("x = ৩! প্রতিটা ধাপে দুই পাশে একই কাজ — এটাই বীজগণিত (অ্যালজেব্রা)।", "x = 3! The same step on both sides every time — that is algebra.", wait=2.0)
        self.cap("আল-খাওয়ারিজমির নাম থেকেই এসেছে \"অ্যালগরিদম\" — ধাপে ধাপে নিয়ম।", "His name gave us the word \"algorithm\" — step-by-step rules.", wait=2.4)
        self.drop_cap()
        self.ayah("55:9", "সূরা আর-রহমান", "Surah Ar-Rahman", "55:9")
