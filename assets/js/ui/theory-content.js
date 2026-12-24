/* ============================================================
   Càlcul · Parcial 2 — Contingut teòric (català)
   Integrals, àrees i volums, EDO de primer i segon ordre, models.
   ============================================================ */
(function (global) {
  'use strict';
  const R = String.raw;

  const CONTENT = {
    tfc: {
      title: 'Integral definida i teorema fonamental',
      subtitle: 'Barrow, derivar funcions definides per integrals, regla de Leibniz',
      html: R`
        <p class="lead">Surt <strong>cada any</strong>, normalment com a primer apartat: «Calculeu $H'(1)$» o «Calculeu la derivada de $F(x) = \int_{a(x)}^{b(x)} f(t)\,dt$». Són punts gairebé regalats si saps la recepta.</p>
        <h3>1. Regla de Barrow</h3>
        <p>Si $F$ és una primitiva de $f$ (és a dir, $F' = f$) i $f$ és contínua a $[a, b]$:</p>
        $$\int_a^b f(x)\,dx = F(b) - F(a) = \Big[F(x)\Big]_a^b$$
        <h3>2. Teorema fonamental del càlcul (TFC)</h3>
        <div class="thm"><strong>TFC.</strong> Si $f$ és contínua, $G(x) = \int_a^x f(t)\,dt$ és derivable i $G'(x) = f(x)$.</div>
        <p><strong>Per què?</strong> $G(x)$ és l'àrea sota $f$ des de $a$ fins a $x$. Si avancem una mica, de $x$ a $x + h$, l'àrea creix aproximadament un rectangle d'alçada $f(x)$ i amplada $h$: $G(x + h) - G(x) \approx f(x)\,h$. Dividint per $h$ i fent $h \to 0$, surt $G'(x) = f(x)$.</p>
        <p>Amb la regla de la cadena i límits variables (<strong>regla de Leibniz</strong>):</p>
        $$\frac{d}{dx}\int_{u(x)}^{v(x)} f(t)\,dt = f\big(v(x)\big)\,v'(x) - f\big(u(x)\big)\,u'(x)$$
        <div class="tip"><strong>Recepta en 3 passos.</strong> (1) Identifica $f(t)$, el límit de dalt $v(x)$ i el de baix $u(x)$. (2) Substitueix: $f(v(x))\,v'(x) - f(u(x))\,u'(x)$; si un límit és constant, el seu terme és $0$. (3) Si et demanen $F'(a)$, avalua al final.</div>
        <div class="example"><strong>Juny 2024.</strong> $H(x) = \int_0^{x^{3}} e^{2t^{2}}dt$. Aquí $v = x^{3}$, $v' = 3x^{2}$: $H'(x) = e^{2x^{6}}\cdot 3x^{2}$ i $H'(1) = 3e^{2}$.</div>
        <div class="example"><strong>Juny 2023.</strong> $F(x) = \int_{-x}^{e^{x}} \frac{\sin t}{t}dt$: $F'(x) = \frac{\sin(e^{x})}{e^{x}}e^{x} - \frac{\sin(-x)}{-x}\cdot(-1) = \sin(e^{x}) + \frac{\sin x}{x}$.</div>
        <div class="example"><strong>2025/26 (test).</strong> $F(x) = \sqrt{\int_0^{x^{2}} te^{t}dt}$: és una composició $\sqrt{G(x^{2})}$, per tant $F'(x) = \frac{G'(x^{2})\cdot 2x}{2\sqrt{G(x^{2})}}$. A $x = 1$ cal $G(1) = \int_0^1 te^{t}dt = 1$, i surt $F'(1) = e$.</div>
        <div class="example"><strong>Els dos límits variables.</strong> $H(x) = \int_{x}^{x^{2}} e^{t^{2}}dt$: $v = x^{2}$, $v' = 2x$; $u = x$, $u' = 1$. Per tant $H'(x) = e^{x^{4}}\cdot 2x - e^{x^{2}}\cdot 1$ i $H'(1) = 2e - e = e$.</div>
        <h3>3. Errors típics</h3>
        <ul class="warn-list">
          <li>Oblidar multiplicar per la derivada del límit ($v'(x)$).</li>
          <li>Si el límit variable és el de <strong>baix</strong>, el signe és negatiu.</li>
          <li>Intentar calcular la integral: sovint és impossible ($e^{t^{2}}$, $\sin(t^{2})$, $\frac{\sin t}{t}$...) i no cal.</li>
          <li>Si hi ha una funció <em>fora</em> de la integral (arrel, potència), primer regla de la cadena exterior i després el TFC.</li>
        </ul>
        <h3>4. Propietats útils</h3>
        <ul>
          <li>$\int_a^b f = -\int_b^a f$; $\int_a^a f = 0$; $\int_a^b f = \int_a^c f + \int_c^b f$.</li>
          <li>Funció senar a $[-a, a]$: $\int_{-a}^{a} f = 0$. Parella: $\int_{-a}^{a} f = 2\int_0^a f$.</li>
          <li>Punt crític de $F(x) = \int_c^{v(x)} f$: on $f(v(x))\,v'(x) = 0$ (seminari 4).</li>
        </ul>
        <div class="example"><strong>Extrems d'una funció integral.</strong> $F(x) = \int_0^{x}(t^{2} - 4)e^{t}\,dt$. Pel TFC, $F'(x) = (x^{2} - 4)e^{x}$, que s'anul·la a $x = \pm 2$. Signe de $F'$: positiu a $(-\infty, -2)$, negatiu a $(-2, 2)$ i positiu a $(2, \infty)$. Per tant, a $x = -2$ hi ha un màxim relatiu i a $x = 2$ un mínim relatiu. No ha calgut integrar res.</div>
        <h3>5. Novetat 2025/26: comptar zeros i estudiar el creixement</h3>
        <p>A la recuperació de 2025/26 va sortir: <em>«Quants zeros té $F(x) = \int_0^{x^{2}}\ln(1 + t^{4})\,dt$?»</em> No es pot integrar, però no cal:</p>
        <ol>
          <li>$F(0) = \int_0^0 = 0$: $x = 0$ és un zero.</li>
          <li>$F'(x) = \ln(1 + x^{8})\cdot 2x$ té el signe de $x$: $F$ decreix a $(-\infty, 0)$ i creix a $(0, \infty)$.</li>
          <li>Per tant $F(x) > F(0) = 0$ si $x \neq 0$: <strong>un sol zero</strong>.</li>
        </ol>
        <div class="tip">Truc: si l'integrand és positiu, $\int_a^b > 0$ quan $b > a$ i $< 0$ quan $b < a$. Amb $\int_1^{x^{2}}$ (integrand positiu) els zeros són on $x^{2} = 1$: dos zeros.</div>
        <p>També a la recuperació: $F(t) = \int_{t^{2}}^{t} f(x)\,dx$ amb $f(x) = \frac{x^{3} + 2x^{2} + 3x + 2}{x^{2} + 1}$. Per a quins $\alpha$ és finit $\lim_{t\to\infty}\frac{F(t)}{t^{\alpha}}$?</p>
        <ol>
          <li><strong>Divideix</strong>: $x^{3} + 2x^{2} + 3x + 2 = (x + 2)(x^{2} + 1) + 2x$, així que $f(x) = x + 2 + \frac{2x}{x^{2} + 1}$.</li>
          <li><strong>Primitiva</strong>: $G(x) = \frac{x^{2}}{2} + 2x + \ln(x^{2} + 1)$, i $F(t) = G(t) - G(t^{2})$:
            $$F(t) = \frac{t^{2}}{2} + 2t + \ln(t^{2} + 1) - \frac{t^{4}}{2} - 2t^{2} - \ln(t^{4} + 1)$$</li>
          <li><strong>Terme dominant</strong>: la potència més alta és $-\frac{t^{4}}{2}$ (els logaritmes creixen més a poc a poc que qualsevol potència).</li>
          <li><strong>Conclusió</strong>: $\frac{F(t)}{t^{\alpha}} \to -\frac12$ si $\alpha = 4$, $\to 0$ si $\alpha > 4$ i $\to -\infty$ si $\alpha < 4$. És finit si i només si $\alpha \ge 4$.</li>
        </ol>`
    },
    primitives: {
      title: 'Mètodes d\'integració',
      subtitle: 'Immediates, canvi de variable, per parts i trigonomètriques',
      html: R`
        <div class="tip"><strong>Com triar el mètode</strong> (en aquest ordre):
          <ol>
            <li>És <strong>immediata</strong> o ho és gairebé ($\frac{f'}{f}$, $f'f^{n}$, $f'e^{f}$)? Fes-la directament.</li>
            <li>Hi ha una funció «a dins» i la seva derivada «a fora» ($xe^{x^{2}}$, $\frac{\ln x}{x}$, $\sin^{3}x\cos x$)? <strong>Canvi de variable</strong>.</li>
            <li>És un producte de dues famílies diferents (polinomi × exponencial, polinomi × trig., $\ln x$ o $\arctan x$ sols)? <strong>Per parts</strong>.</li>
            <li>És un quocient de polinomis? <strong>Fraccions simples</strong> (divideix primer si cal).</li>
            <li>Potències de $\sin$ i $\cos$? Senar → canvi; totes parelles → angle doble.</li>
          </ol></div>
        <h3>1. Primitives immediates (cal saber-les de memòria)</h3>
        <div class="formula-grid">
          <div class="formula"><span class="formula-title">Potència</span>$\int x^{n}dx = \frac{x^{n+1}}{n+1}$ ($n \ne -1$)</div>
          <div class="formula"><span class="formula-title">Logaritme</span>$\int \frac{dx}{x} = \ln|x|$, $\int\frac{f'}{f} = \ln|f|$</div>
          <div class="formula"><span class="formula-title">Exponencial</span>$\int e^{ax}dx = \frac{e^{ax}}{a}$</div>
          <div class="formula"><span class="formula-title">Trig.</span>$\int \sin ax = -\frac{\cos ax}{a}$, $\int\cos ax = \frac{\sin ax}{a}$</div>
          <div class="formula"><span class="formula-title">Arctangent</span>$\int\frac{dx}{x^{2} + a^{2}} = \frac1a\arctan\frac xa$</div>
          <div class="formula"><span class="formula-title">Arcsinus</span>$\int\frac{dx}{\sqrt{1 - x^{2}}} = \arcsin x$</div>
          <div class="formula"><span class="formula-title">Generalitzada</span>$\int f'f^{n} = \frac{f^{n+1}}{n+1}$, $\int f'e^{f} = e^{f}$</div>
          <div class="formula"><span class="formula-title">Arrel</span>$\int\frac{f'}{\sqrt f} = 2\sqrt f$</div>
        </div>
        <h3>2. Canvi de variable</h3>
        <p>Busca una funció $u = g(x)$ <strong>la derivada de la qual també hi sigui</strong> (llevat d'una constant): $\int f(g(x))\,g'(x)\,dx = \int f(u)\,du$.</p>
        <div class="example"><strong>Juny 2024.</strong> $\int_1^{e}\frac{\sqrt{1 + \ln x}}{x}dx$: $u = 1 + \ln x$, $du = \frac{dx}{x}$, límits $u: 1 \to 2$. Queda $\int_1^2\sqrt u\,du = \frac23\left(2\sqrt2 - 1\right)$.</div>
        <div class="tip">En una integral <strong>definida</strong>, canvia també els límits i no cal desfer el canvi.</div>
        <p><strong>Canvis típics:</strong> $u = x^{2} + c$ (si a fora hi ha $x$), $u = \ln x$ (si hi ha $\frac1x$), $u = e^{x}$ (si hi ha $e^{x}$ i alguna funció de $e^{x}$), $u = \sin x$ o $\cos x$ (potències senars). Si el factor de fora no quadra exactament, ajusta una constant: $\int xe^{x^{2}}dx = \frac12\int e^{u}du = \frac12e^{x^{2}} + C$.</p>
        <h3>3. Integració per parts</h3>
        $$\int u\,dv = uv - \int v\,du$$
        <p>Tria $u$ = la que es <strong>simplifica en derivar</strong>. Ordre orientatiu (LIATE): <strong>L</strong>ogaritmes, <strong>I</strong>nverses (arctan), <strong>A</strong>lgebraiques (polinomis), <strong>T</strong>rigonomètriques, <strong>E</strong>xponencials.</p>
        <div class="example"><strong>El cas més curt:</strong> $\int\ln x\,dx$, amb $u = \ln x$ i $dv = dx$ ($v = x$): $x\ln x - \int x\cdot\frac1x\,dx = x\ln x - x + C$. El «truc» és prendre $dv = dx$.</div>
        <div class="example"><strong>Dues vegades.</strong> $\int x^{2}e^{x}dx$: amb $u = x^{2}$ queda $x^{2}e^{x} - \int 2xe^{x}dx$, i la nova integral es torna a fer per parts ($u = 2x$): $2xe^{x} - 2e^{x}$. Total: $e^{x}(x^{2} - 2x + 2) + C$.</div>
        <table class="fact-table">
          <tr><th>Integral</th><th>$u$</th><th>Resultat</th></tr>
          <tr><td>$\int xe^{ax}$</td><td>$x$</td><td>$e^{ax}\left(\frac xa - \frac{1}{a^{2}}\right)$</td></tr>
          <tr><td>$\int p(x)e^{ax}$</td><td>$p$</td><td>$e^{ax}\left(\frac pa - \frac{p'}{a^{2}} + \frac{p''}{a^{3}} - \cdots\right)$</td></tr>
          <tr><td>$\int x\sin ax$</td><td>$x$</td><td>$-\frac{x\cos ax}{a} + \frac{\sin ax}{a^{2}}$</td></tr>
          <tr><td>$\int x^{n}\ln x$</td><td>$\ln x$</td><td>$\frac{x^{n+1}}{n+1}\ln x - \frac{x^{n+1}}{(n+1)^{2}}$</td></tr>
          <tr><td>$\int x\arctan x$</td><td>$\arctan x$</td><td>$\frac{x^{2} + 1}{2}\arctan x - \frac x2$</td></tr>
          <tr><td>$\int e^{ax}\sin bx$</td><td>cíclica</td><td>$\frac{e^{ax}}{a^{2} + b^{2}}(a\sin bx - b\cos bx)$</td></tr>
        </table>
        <h3>4. Potències de sinus i cosinus</h3>
        <ul>
          <li><strong>Alguna potència senar</strong> (p. ex. $\sin^{3}x\cos^{4}x$): separa un factor de la senar i passa la resta amb $\sin^{2} + \cos^{2} = 1$. Si el sinus és senar, $t = \cos x$ ($dt = -\sin x\,dx$); si ho és el cosinus, $t = \sin x$.</li>
          <li><strong>Totes parelles</strong>: angle doble, $\sin^{2}x = \frac{1 - \cos 2x}{2}$, $\cos^{2}x = \frac{1 + \cos 2x}{2}$, $\sin x\cos x = \frac{\sin 2x}{2}$.</li>
        </ul>
        <div class="example"><strong>Potència parella.</strong> $\int\cos^{2}x\,dx = \int\frac{1 + \cos 2x}{2}\,dx = \frac{x}{2} + \frac{\sin 2x}{4} + C$.</div>
        <div class="example"><strong>2025/26.</strong> $\int\sin^{3}x\cos^{4}x\,dx = \int(1 - \cos^{2}x)\cos^{4}x\sin x\,dx \overset{t = \cos x}{=} -\int(t^{4} - t^{6})dt = \frac{\cos^{7}x}{7} - \frac{\cos^{5}x}{5} + C$.</div>
        <div class="tip"><strong>Comprova sempre derivant.</strong> És la manera més ràpida de detectar errors de signe.</div>`
    },
    racionals: {
      title: 'Integrals racionals (fraccions simples)',
      subtitle: 'L\'exercici que ha sortit tots els anys',
      html: R`
        <p class="lead">Ha sortit a <strong>tots</strong> els segons parcials amb problemes que tenim (2018, 2023, 2024, 2025, 2026 i la recuperació). La recepta és sempre la mateixa.</p>
        <h3>Recepta</h3>
        <ol>
          <li>Si $\text{grau}(N) \ge \text{grau}(D)$, divideix primer: $\frac ND = Q + \frac{R}{D}$.</li>
          <li><strong>Factoritza del tot</strong> el denominador. Compte: $x^{2} - 1 = (x - 1)(x + 1)$; $x^{2} + 4$ no es pot factoritzar (irreductible).</li>
          <li>Escriu la descomposició:
            <ul>
              <li>$(x - a)$ simple → $\frac{A}{x - a}$</li>
              <li>$(x - a)^{2}$ → $\frac{A}{x - a} + \frac{B}{(x - a)^{2}}$</li>
              <li>$x^{2} + px + q$ irreductible → $\frac{Bx + C}{x^{2} + px + q}$</li>
            </ul></li>
          <li>Multiplica pel denominador i troba les constants: <strong>substitueix les arrels</strong> (dona les constants dels factors lineals de cop) i després iguala coeficients o dona un altre valor a $x$.</li>
          <li>Integra cada terme.</li>
        </ol>
        <div class="example"><strong>Si cal dividir.</strong> $\int\frac{x^{3} + 1}{x^{2} - 1}dx$: el grau de dalt (3) és més gran que el de baix (2). Dividint, $x^{3} + 1 = x(x^{2} - 1) + (x + 1)$, i com que $\frac{x + 1}{(x - 1)(x + 1)} = \frac{1}{x - 1}$:
          $$\int\frac{x^{3} + 1}{x^{2} - 1}dx = \int\left(x + \frac{1}{x - 1}\right)dx = \frac{x^{2}}{2} + \ln|x - 1| + C$$</div>
        <h3>Les integrals que en surten</h3>
        $$\int\frac{A}{x - a}dx = A\ln|x - a|, \qquad \int\frac{B}{(x - a)^{2}}dx = -\frac{B}{x - a}$$
        $$\int\frac{Bx + C}{x^{2} + k^{2}}dx = \frac B2\ln(x^{2} + k^{2}) + \frac Ck\arctan\frac xk$$
        <p>Si el quadràtic no és $x^{2} + k^{2}$, completa quadrats: $x^{2} + 2x + 2 = (x + 1)^{2} + 1$, i escriu $Bx + C = B(x + 1) + (C - B)$. La primera part dona un logaritme i la segona un arctangent.</p>
        <div class="example"><strong>Exemple.</strong> $\int\frac{x + 3}{x^{2} + 2x + 2}dx$. La derivada del denominador és $2x + 2 = 2(x + 1)$, així que escrivim $x + 3 = (x + 1) + 2$:
          $$\int\frac{x + 1}{(x + 1)^{2} + 1}dx + \int\frac{2}{(x + 1)^{2} + 1}dx = \frac12\ln(x^{2} + 2x + 2) + 2\arctan(x + 1) + C$$</div>
        <div class="example"><strong>2024/25.</strong> $\frac{x^{2}}{(x - 1)(x + 1)^{2}} = \frac{A}{x - 1} + \frac{B}{x + 1} + \frac{C}{(x + 1)^{2}}$. Multiplicant: $x^{2} = A(x + 1)^{2} + B(x - 1)(x + 1) + C(x - 1)$.
          <br>$x = 1$: $1 = 4A$, $A = \frac14$. $x = -1$: $1 = -2C$, $C = -\frac12$. Coeficient de $x^{2}$: $1 = A + B$, $B = \frac34$.
          <br>$\int = \frac14\ln|x - 1| + \frac34\ln|x + 1| + \frac{1}{2(x + 1)} + C$.</div>
        <div class="example"><strong>Juny 2024 (amb factor quadràtic), pas a pas.</strong> $\frac{x}{(x - 3)(x^{2} + 4)} = \frac{A}{x - 3} + \frac{Bx + C}{x^{2} + 4}$. Multiplicant: $x = A(x^{2} + 4) + (Bx + C)(x - 3)$.
          <br>$x = 3$ (l'única arrel real): $3 = 13A$, $A = \frac{3}{13}$.
          <br>Per a $B$ i $C$ igualem coeficients. De $x^{2}$: $0 = A + B$, així que $B = -\frac{3}{13}$. Del terme independent: $0 = 4A - 3C$, així que $C = \frac{4A}{3} = \frac{4}{13}$.
          <br>Integrant, amb $\int\frac{Bx}{x^{2} + 4} = \frac B2\ln(x^{2} + 4)$ i $\int\frac{C}{x^{2} + 4} = \frac C2\arctan\frac x2$:
          $$\int = \frac{3}{13}\ln|x - 3| - \frac{3}{26}\ln(x^{2} + 4) + \frac{2}{13}\arctan\frac x2 + C$$</div>
        <ul class="warn-list">
          <li>Oblidar el valor absolut a $\ln|x - a|$.</li>
          <li>Posar $\frac{A}{x^{2} + 4}$ en lloc de $\frac{Ax + B}{x^{2} + 4}$.</li>
          <li>Per a $(x - a)^{2}$ posar només $\frac{B}{(x - a)^{2}}$ (cal també $\frac{A}{x - a}$).</li>
        </ul>
        <h3>Novetat 2025/26: límit a l'infinit d'una primitiva</h3>
        <p>Recuperació 2025/26: <em>«Sigui $F$ una primitiva de $\frac{x + 2}{(x - 1)(x + 3)^{2}}$. El límit $\lim_{x\to\infty}F(x)$...»</em></p>
        <p>$F = A\ln|x - 1| + B\ln|x + 3| - \frac{C}{x + 3} + K$. El terme $\frac{C}{x + 3} \to 0$ i els logaritmes es compensen si $A + B = 0$. I $A + B$ és el coeficient de $x^{2}$ del numerador quan multipliques: aquí $0$. Llavors $F \approx A\ln\frac{x - 1}{x + 3} + K \to K$: <strong>és finit</strong>.</p>
        <div class="tip">Regla ràpida: si $\text{grau}(D) - \text{grau}(N) \ge 2$, el límit és finit. Si la diferència és 1, $F \approx c\ln x \to \pm\infty$ segons el signe del coeficient principal.</div>`
    },
    arees: {
      title: 'Àrees i volums',
      subtitle: 'Àrea entre corbes, discos, volanderes i capes cilíndriques',
      html: R`
        <h3>1. Àrea entre dues corbes</h3>
        $$\text{Àrea} = \int_a^b |f(x) - g(x)|\,dx$$
        <ol>
          <li><strong>Punts de tall</strong>: resol $f(x) = g(x)$.</li>
          <li>A cada interval entre talls, mira <strong>qui està per sobre</strong> (un punt de prova).</li>
          <li>Integra (de dalt menys de baix) a cada tros i suma.</li>
        </ol>
        <div class="example"><strong>Pas a pas.</strong> Àrea entre $f(x) = x^{3}$ i $g(x) = x$.
          <br>1. Talls: $x^{3} = x \iff x(x - 1)(x + 1) = 0$, és a dir $x = -1, 0, 1$.
          <br>2. Punts de prova: a $x = -\frac12$, $f = -\frac18 > g = -\frac12$ ($f$ a dalt); a $x = \frac12$, $f = \frac18 < g = \frac12$ ($g$ a dalt).
          <br>3. $\int_{-1}^{0}(x^{3} - x)\,dx = \frac14$ i $\int_0^1(x - x^{3})\,dx = \frac14$. Àrea total $= \frac12$. (Integrant $x^{3} - x$ d'una tirada sortiria $0$.)</div>
        <div class="warn">L'error més car: integrar $f - g$ d'una tirada quan es creuen. A 2025/26 ($f = x^{3} - 4x$, $g = x$) donaria $0$ en lloc de $\frac{25}{2}$.</div>
        <div class="example"><strong>Juny 2023.</strong> $y = e^{-x}$ i $y = e^{-x}(x^{2} - 3x + 3)$: es tallen on $x^{2} - 3x + 2 = 0$, és a dir, $x = 1, 2$. Àrea $= \int_1^2 e^{-x}(-(x - 1)(x - 2))dx = 3e^{-2} - e^{-1} \approx 0{,}0381$.</div>
        <div class="example"><strong>Juny 2024.</strong> $f(x) = (\sin x\cos x)^{3}$ a $[0, \frac\pi2]$, amb l'eix: és $\ge 0$ i $\int_0^{\pi/2}\sin^{3}x\cos^{3}x\,dx = \frac{1}{12}$.</div>
        <div class="example"><strong>2025/26.</strong> Trobar $k$ perquè l'àrea sota $f = \frac{2kx}{1 + x^{2}}$ i sota $g = 2xe^{-x^{2}}$ a $[0, 1]$ coincideixin: $k\ln 2 = 1 - \frac1e$, $k = \frac{e - 1}{e\ln 2}$.</div>
        <h3>2. Volums de revolució</h3>
        <p><strong>Idea:</strong> talla el sòlid en trossos prims i suma'ls. Si gira al voltant de l'eix $OX$ i talles perpendicularment a l'eix, cada tros és un <strong>disc</strong> de radi $f(x)$ i gruix $dx$: volum $\pi f(x)^{2}dx$. Si gira al voltant de l'eix vertical, és més fàcil prendre franges verticals: cada una genera una <strong>capa cilíndrica</strong> de radi $x$, alçada $f(x)$ i gruix $dx$, amb volum $2\pi x\,f(x)\,dx$ (perímetre × alçada × gruix).</p>
        <div class="formula-grid">
          <div class="formula"><span class="formula-title">Discos (eix OX)</span>$V = \pi\int_a^b f(x)^{2}dx$</div>
          <div class="formula"><span class="formula-title">Volanderes (OX)</span>$V = \pi\int_a^b \left(f^{2} - g^{2}\right)dx$</div>
          <div class="formula"><span class="formula-title">Capes (eix vertical)</span>$V = 2\pi\int_a^b x\,f(x)\,dx$ ($0 \le a$)</div>
        </div>
        <div class="example"><strong>2024/25.</strong> $y = xe^{x}$, $y = 0$, $x = 1$ gira al voltant d'$OX$: $V = \pi\int_0^1 x^{2}e^{2x}dx = \frac\pi4(e^{2} - 1)$.</div>
        <div class="example"><strong>Juny 2024.</strong> $f(x) = \sin(3x)$ entre $0$ i $\frac\pi3$, gir al voltant de l'eix <strong>vertical</strong>: capes, $V = 2\pi\int_0^{\pi/3}x\sin(3x)\,dx = 2\pi\cdot\frac\pi9 = \frac{2\pi^{2}}{9}$.</div>
        <div class="tip">Llegeix bé quin eix: «eix $OX$» / «eix horitzontal» → discos; «eix vertical» / «eix $OY$» → capes (o discos en $y$, si pots aïllar $x$).</div>
        <ul>
          <li><strong>Regió entre dues corbes</strong> ($f \ge g \ge 0$): discos amb forat (volanderes), $\pi\int(f^{2} - g^{2})$. No és $\pi\int(f - g)^{2}$!</li>
          <li><strong>Capes entre dues corbes</strong>: $2\pi\int x\,(f(x) - g(x))\,dx$.</li>
          <li><strong>Discos al voltant de $OY$</strong>: si pots escriure $x = h(y)$, $V = \pi\int h(y)^{2}\,dy$ (amb límits en $y$).</li>
        </ul>`
    },
    edo1: {
      title: 'EDO de primer ordre',
      subtitle: 'Variables separables, lineals (factor integrant) i canvis de variable',
      html: R`
        <div class="tip"><strong>Com reconèixer el tipus</strong> (mira-ho sempre abans de començar):
          <ul>
            <li>Pots escriure-la com $y' = g(x)\,h(y)$ (un producte, una part només amb $x$ i l'altra només amb $y$)? <strong>Separable</strong>.</li>
            <li>La $y$ i la $y'$ hi surten «soles» i elevades a $1$: $y' + p(x)y = q(x)$? <strong>Lineal</strong>. Si $p$ i $q$ són constants, també és separable.</li>
            <li>Ni una cosa ni l'altra? Normalment l'enunciat et dona un <strong>canvi de variable</strong> que la converteix en una de les dues.</li>
          </ul></div>
        <h3>1. Variables separables: $y' = g(x)\,h(y)$</h3>
        $$\frac{dy}{h(y)} = g(x)\,dx \;\Rightarrow\; \int\frac{dy}{h(y)} = \int g(x)\,dx + C$$
        <ul>
          <li>Si dividint per $h(y)$ pots perdre solucions constants ($h(y_0) = 0 \Rightarrow y = y_0$ és solució).</li>
          <li>Si surt $\ln|y| = \ldots + c$, escriu $y = Ce^{\ldots}$ (la $C$ absorbeix el signe).</li>
          <li>Si hi ha condició inicial, substitueix-la i aïlla $C$. Comprova el signe de l'arrel quadrada amb $y(x_0)$.</li>
        </ul>
        <div class="example"><strong>2024/25.</strong> $(\sin x)(\sin y) + (\cos y)y' = 0 \Rightarrow \frac{\cos y}{\sin y}dy = -\sin x\,dx \Rightarrow \ln|\sin y| = \cos x + c$, és a dir, $|\sin y| = Ce^{\cos x}$.</div>
        <div class="example"><strong>2025/26.</strong> $y' = (y - 1)(y + 1)$, $y(0) = 2$: fraccions simples a l'esquerra, $\frac12\ln\left|\frac{y - 1}{y + 1}\right| = x + c$, $\frac{y - 1}{y + 1} = \frac13e^{2x}$, $y = \frac{3 + e^{2x}}{3 - e^{2x}}$.</div>
        <h3>2. Lineals: $y' + p(x)\,y = q(x)$</h3>
        <p><strong>Pas 0: forma estàndard.</strong> El coeficient de $y'$ ha de ser $1$. Si l'equació és $2xh' - h = 3x^{2}$, divideix per $2x$: $h' - \frac{1}{2x}h = \frac{3x}{2}$, i per tant $p(x) = -\frac{1}{2x}$ (amb el signe!).</p>
        <p><strong>Per què funciona el factor integrant?</strong> Busquem $\mu$ tal que $\mu y' + \mu p\,y$ sigui la derivada d'un producte. Com que $(\mu y)' = \mu y' + \mu' y$, cal $\mu' = \mu p$, és a dir, $\mu = e^{\int p}$.</p>
        <div class="thm"><strong>Factor integrant.</strong> $\mu(x) = e^{\int p(x)dx}$. Multiplicant: $(\mu y)' = \mu q$, i per tant
        $$y = \frac{1}{\mu(x)}\left(\int\mu(x)q(x)\,dx + C\right)$$</div>
        <table class="fact-table">
          <tr><th>$p(x)$</th><th>$\mu(x)$</th></tr>
          <tr><td>$a$ (constant)</td><td>$e^{ax}$</td></tr>
          <tr><td>$\frac kx$</td><td>$x^{k}$</td></tr>
          <tr><td>$2x$</td><td>$e^{x^{2}}$</td></tr>
          <tr><td>$\frac{1}{x + c}$</td><td>$x + c$</td></tr>
          <tr><td>$-\cos(2x)$</td><td>$e^{-\frac{\sin 2x}{2}}$</td></tr>
        </table>
        <div class="example"><strong>Juny 2024.</strong> $y' + \frac yx = e^{-2x^{2}}$, $y(1) = 2$.
          <br>$p = \frac1x$, $\mu = e^{\ln x} = x$. Multiplicant: $(xy)' = xe^{-2x^{2}}$, i integrant (canvi $u = -2x^{2}$): $xy = -\frac14e^{-2x^{2}} + C$.
          <br>Amb $y(1) = 2$: $2 = -\frac14e^{-2} + C$, així que $C = 2 + \frac{e^{-2}}{4}$. Dividint per $x$ (també la $C$!):
          $$y = \frac{1}{x}\left(2 + \frac{e^{-2}}{4} - \frac{e^{-2x^{2}}}{4}\right)$$</div>
        <div class="example"><strong>Juny 2023.</strong> $y' - \cos(2x)\,y = \cos(2x)$. Truc: $y = -1$ és solució particular! I l'homogènia dona $Ce^{\frac{\sin 2x}{2}}$. Per tant $y = -1 + Ce^{\frac{\sin 2x}{2}}$.</div>
        <div class="tip"><strong>Alternativa amb coeficients constants</strong> ($y' + ay = q(x)$): $y = Ce^{-ax} + y_p$, amb $y_p$ del mateix tipus que $q$ (polinomi, exponencial, sinus i cosinus).</div>
        <h3>3. Canvis de variable que han sortit</h3>
        <ul>
          <li>$y' = (x + y)^{2}$: $z = x + y$ dona $z' = 1 + z^{2}$ (separable).</li>
          <li>$x^{2} + y^{2} = 2xyy'$: $u = y^{2}$ dona una lineal.</li>
          <li>2025/26: $\frac1v = y - 2$ transforma $y' = (y - 1)(y - 2)$ en $v' = -v - 1$. Per «provar» un canvi: aïlla $y$, deriva ($y' = -\frac{v'}{v^{2}}$) i substitueix.</li>
        </ul>
        <h3>4. Variació de constants (el mètode de les solucions oficials)</h3>
        <p>A les solucions oficials de 2025/26 les lineals es resolen així. Dona el mateix que el factor integrant:</p>
        <ol>
          <li><strong>Homogènia</strong> ($q = 0$): és separable, $y_h = K e^{-\int p}$.</li>
          <li><strong>Variació de constants</strong>: proves $y = K(x)\,e^{-\int p}$. En substituir, els termes amb $K(x)$ es cancel·len i queda $K'(x)e^{-\int p} = q(x)$.</li>
          <li>Integres $K'(x)$ i escrius $y = y_h + y_p$.</li>
        </ol>
        <div class="example"><strong>Recuperació 2025/26.</strong> $2xh' - h = 3x^{2}$. Homogènia: $\frac{h'}{h} = \frac{1}{2x} \Rightarrow h_h = K\sqrt{x}$. Variació: $2xK'\sqrt{x} = 3x^{2} \Rightarrow K' = \frac32\sqrt{x} \Rightarrow K = x^{3/2}$, així que $h = x^{2} + K\sqrt{x}$.
          <br>Després es tria la $K$ que compleix $\int_0^1 \big(h(x) - (1 + x)e^{-2x}\big)dx = 0$: $\frac13 + \frac23K = \frac34 - \frac{5}{4e^{2}}$, és a dir $K = \frac58 - \frac{15}{8e^{2}}$.</div>
        <h3>5. Solucions d'equilibri (compte amb la condició inicial!)</h3>
        <p>Si $y' = g(y)$ i $g(y_0) = 0$, la funció constant $y \equiv y_0$ és solució. Si la condició inicial és just $y(0) = y_0$, la solució és <strong>constant</strong>.</p>
        <div class="example"><strong>2025/26, versió 2.</strong> $y' = (y + 2)(y - 3)$ amb $y(0) = 3$: la solució és $y(x) = 3$. Si separes variables, estàs dividint per $y - 3 = 0$, i per això la fórmula general «no la troba».</div>`
    },
    edo2: {
      title: 'EDO lineals de segon ordre',
      subtitle: 'Coeficients constants: homogènia, coeficients indeterminats i condicions inicials',
      html: R`
        <p class="lead">$y'' + by' + cy = g(x)$. Ha sortit a <strong>tots</strong> els parcials. Solució general = $y_h + y_p$.</p>
        <h3>1. Homogènia: el polinomi característic $r^{2} + br + c = 0$</h3>
        <p><strong>D'on surt?</strong> Provem $y = e^{rx}$: com que $y' = re^{rx}$ i $y'' = r^{2}e^{rx}$, l'equació queda $(r^{2} + br + c)e^{rx} = 0$. L'exponencial no s'anul·la mai, així que cal $r^{2} + br + c = 0$. Cada arrel dona una solució, i la general és una combinació de dues solucions independents.</p>
        <table class="fact-table">
          <tr><th>Arrels</th><th>Solució $y_h$</th></tr>
          <tr><td>Reals diferents $r_1 \neq r_2$</td><td>$C_1e^{r_1x} + C_2e^{r_2x}$</td></tr>
          <tr><td>Doble $r$</td><td>$(C_1 + C_2x)e^{rx}$</td></tr>
          <tr><td>Complexes $\alpha \pm \beta i$</td><td>$e^{\alpha x}(C_1\cos\beta x + C_2\sin\beta x)$</td></tr>
        </table>
        <div class="example"><strong>Juny 2024 / 2018.</strong> $y'' - 4y' + 13y = 0$: $r = \frac{4 \pm\sqrt{16 - 52}}{2} = 2 \pm 3i$, $y_h = e^{2x}(C_1\cos 3x + C_2\sin 3x)$.</div>
        <h3>2. Solució particular (coeficients indeterminats)</h3>
        <table class="fact-table">
          <tr><th>$g(x)$</th><th>Proposta $y_p$</th></tr>
          <tr><td>$ke^{mx}$</td><td>$Ae^{mx}$</td></tr>
          <tr><td>polinomi de grau $n$</td><td>polinomi complet de grau $n$</td></tr>
          <tr><td>$k\cos\omega x$ o $k\sin\omega x$</td><td>$A\cos\omega x + B\sin\omega x$ (tots dos!)</td></tr>
          <tr><td>$P_n(x)\cos\omega x$</td><td>$Q_n(x)\cos\omega x + R_n(x)\sin\omega x$ (polinomis complets)</td></tr>
        </table>
        <div class="warn"><strong>Ressonància.</strong> Si la proposta ja és solució de l'homogènia (perquè $m$, o $\pm\omega i$, és arrel del polinomi característic), multiplica-la per $x$ (o per $x^{2}$ si és arrel doble).</div>
        <div class="example"><strong>2024/25.</strong> $y'' - 7y' + 12y = 4e^{2x}$: arrels $3, 4$; $2$ no és arrel, $y_p = Ae^{2x}$: $(4 - 14 + 12)A = 4$, $A = 2$. $y = C_1e^{3x} + C_2e^{4x} + 2e^{2x}$.</div>
        <div class="example"><strong>Juny 2024.</strong> $y'' - 4y' + 13y = 4e^{x}$: $y_p = Ae^{x}$, $(1 - 4 + 13)A = 4$, $A = \frac25$.</div>
        <div class="example"><strong>2025/26 (test).</strong> $y'' + 4y = x^{3}\cos 2x$: $\pm 2i$ són arrels, per tant $y_p = x\big[(Ax^{3} + Bx^{2} + Cx + D)\cos 2x + (Ex^{3} + Fx^{2} + Gx + H)\sin 2x\big]$.</div>
        <div class="tip"><strong>Drecera:</strong> per a $g = ke^{mx}$ amb $p(m) \neq 0$, $A = \frac{k}{p(m)}$ on $p(r) = r^{2} + br + c$. Si $m$ és arrel simple, $y_p = \frac{k}{p'(m)}xe^{mx}$. Si és arrel doble, $y_p = \frac{k}{2}x^{2}e^{mx}$.</div>
        <div class="example"><strong>Ressonància, fet a mà.</strong> $y'' - 3y' + 2y = e^{x}$. Arrels $1$ i $2$: el $1$ és arrel, així que $Ae^{x}$ no serveix (donaria $0$). Provem $y_p = Axe^{x}$: $y_p' = A(1 + x)e^{x}$, $y_p'' = A(2 + x)e^{x}$. Substituint:
          $$A\big[(2 + x) - 3(1 + x) + 2x\big]e^{x} = -Ae^{x} = e^{x} \;\Rightarrow\; A = -1,\quad y_p = -xe^{x}$$
          (Amb la drecera: $p'(r) = 2r - 3$, $p'(1) = -1$, $A = \frac{1}{-1}$.)</div>
        <div class="example"><strong>Ressonància trigonomètrica.</strong> $y'' + y = \cos x$: $\pm i$ són arrels, així que provem $y_p = x(A\cos x + B\sin x)$. Surt $A = 0$, $B = \frac12$: $y_p = \frac{x}{2}\sin x$.</div>
        <p>Compte amb el cas polinòmic: si $c = 0$ (és a dir, $r = 0$ és arrel), un polinomi del mateix grau no n'hi ha prou, i cal multiplicar-lo per $x$.</p>
        <h3>3. Condicions inicials</h3>
        <p>Primer la solució <strong>general</strong> ($y_h + y_p$), després deriva-la i imposa $y(0)$ i $y'(0)$ (sistema 2×2 en $C_1, C_2$). No imposis les condicions a $y_h$ sola!</p>
        <div class="example"><strong>Exemple complet.</strong> $y'' - 4y' + 13y = 4e^{x}$ amb $y(0) = 0$, $y'(0) = 0$.
          <br>Homogènia: $r = 2 \pm 3i$. Particular: $y_p = \frac25e^{x}$ (veure a dalt). General:
          $$y = e^{2x}(C_1\cos 3x + C_2\sin 3x) + \tfrac25e^{x}$$
          Derivant: $y' = e^{2x}\big[(2C_1 + 3C_2)\cos 3x + (2C_2 - 3C_1)\sin 3x\big] + \frac25e^{x}$.
          <br>$y(0) = C_1 + \frac25 = 0 \Rightarrow C_1 = -\frac25$. $\;y'(0) = 2C_1 + 3C_2 + \frac25 = 0 \Rightarrow C_2 = \frac{2}{15}$.</div>
        <h3>4. Problema invers</h3>
        <p>«L'equació té per solucions $e^{x}$ i $xe^{x}$»: arrel doble $1$, $(r - 1)^{2} = r^{2} - 2r + 1$, és a dir, $y'' - 2y' + y = 0$.</p>
        <h3>5. Arrel doble amb condicions inicials (recuperació 2025/26)</h3>
        <div class="example">$y'' + 4y' + 4y = 0$, $y(0) = 1$, $y'(0) = -1$: arrel doble $-2$, $y = (C_1 + C_2x)e^{-2x}$. $C_1 = 1$; $y'(0) = -2C_1 + C_2 = -1 \Rightarrow C_2 = 1$. Per tant $y = (1 + x)e^{-2x}$, que després es fa servir a l'apartat següent.</div>`
    },
    models: {
      title: 'Models amb equacions diferencials',
      subtitle: 'Creixement, desintegració, refredament, mida màxima, logístic',
      html: R`
        <p class="lead">Un apartat aplicat surt gairebé cada any. Sempre és: plantejar l'EDO → resoldre-la → fer servir les dades per trobar les constants.</p>
        <h3>Com traduir l'enunciat</h3>
        <table class="fact-table">
          <tr><th>Si l'enunciat diu...</th><th>Escriu</th></tr>
          <tr><td>«la velocitat de creixement / la taxa de variació de $P$»</td><td>$P'(t)$</td></tr>
          <tr><td>«és proporcional a $X$»</td><td>$P' = kX$ (una constant $k$ desconeguda)</td></tr>
          <tr><td>«decreix», «es desintegra», «es refreda»</td><td>la $k$ ha de fer que $P' < 0$ (escriu $-k$ amb $k > 0$)</td></tr>
          <tr><td>«es duplica en $T$»</td><td>$P(T) = 2P(0)$</td></tr>
          <tr><td>«a llarg termini»</td><td>$\lim_{t\to\infty}P(t)$</td></tr>
        </table>
        <p>Les dues constants (la de la solució i la $k$ del model) surten de dues dades: normalment $P(0)$ i un altre valor.</p>
        <table class="fact-table">
          <tr><th>Enunciat</th><th>EDO</th><th>Solució</th></tr>
          <tr><td>Velocitat proporcional a la quantitat</td><td>$P' = kP$</td><td>$P = P_0e^{kt}$</td></tr>
          <tr><td>Refredament (Newton), ambient $T_a$</td><td>$T' = -k(T - T_a)$</td><td>$T = T_a + (T_0 - T_a)e^{-kt}$</td></tr>
          <tr><td>Creixement fins a mida màxima $M$</td><td>$y' = k(M - y)$</td><td>$y = M - Ae^{-kt}$</td></tr>
          <tr><td>Logístic</td><td>$P' = rP\left(1 - \frac PK\right)$</td><td>$P = \frac{K}{1 + Ae^{-rt}}$</td></tr>
          <tr><td>Saturació lineal</td><td>$I' = K - I$</td><td>$I = K + Ce^{-t}$</td></tr>
        </table>
        <div class="example"><strong>Juny 2023.</strong> Població que es duplica en 2 hores: $k = \frac{\ln 2}{2}$. Triplicar-se: $3 = e^{kt} \Rightarrow t = 2\frac{\ln 3}{\ln 2} \approx 3{,}17$ h.</div>
        <div class="example"><strong>Juny 2024.</strong> Mida màxima 10 mm, $y(1) = 5$, $y(2) = 7$: $10 - y = Ae^{-kt}$. Dividint les dues dades: $e^{-k} = \frac35$. Llavors $10 - y(3) = 3\cdot\frac35 = \frac95$, $y(3) = 8{,}2$ mm. <em>No cal calcular $k$ ni $A$ per separat!</em></div>
        <div class="example"><strong>Recuperació 2024.</strong> $x' = kx$, $x(0) = 100$, $x'(0) = -10$: $k = -\frac{1}{10}$, $x(t) = 100e^{-t/10}$.</div>
        <h3>El model logístic, resolt</h3>
        <p>$P' = rP\left(1 - \frac PK\right)$ és separable: $\frac{dP}{P(1 - P/K)} = r\,dt$. Amb fraccions simples, $\frac{K}{P(K - P)} = \frac1P + \frac{1}{K - P}$, i integrant:</p>
        $$\ln\frac{P}{K - P} = rt + c \;\Rightarrow\; \frac{P}{K - P} = Ce^{rt} \;\Rightarrow\; P(t) = \frac{K}{1 + Ae^{-rt}},\quad A = \frac{K - P_0}{P_0}$$
        <p>Comprova-ho: a $t = 0$ dona $P_0$, i quan $t \to \infty$ tendeix a $K$ (la capacitat màxima).</p>
        <div class="tip"><strong>Truc de les dades equiespaiades:</strong> si tens $y(1)$ i $y(2)$, el quocient dona $e^{-k}$ directament, i $y(3)$ surt multiplicant una altra vegada.</div>
        <div class="tip">Temps de semidesintegració $T$: $k = \frac{\ln 2}{T}$. Temps per arribar a $\frac{1}{n}$: $t = T\log_2 n$.</div>
        <h3>Novetats 2025/26</h3>
        <ul>
          <li><strong>Logístic amb taxa:</strong> $R' = 0{,}3\,R\left(1 - \frac{R}{500}\right)$ dona $R = \frac{500}{1 + Ae^{-0{,}3t}}$. <strong>Saturació lineal:</strong> $R' = 150 - 0{,}3R$ dona $R = 500 + Ce^{-0{,}3t}$. Totes dues tendeixen a $500$, així que el límit del quocient és $1$.</li>
          <li><strong>Màxim de la velocitat al logístic:</strong> per a $y' = y(N - y)$, $y'$ és màxima quan $y = \frac N2$. Derivant, $y'' = y'(N - 2y) = 0$; o bé: $y(N - y)$ és una paràbola amb el màxim a $\frac N2$.</li>
        </ul>`
    },
    estrategia: {
      title: 'Estratègia d\'examen',
      subtitle: 'Com repartir el temps, el test i els errors que més punts costen',
      html: R`
        <h3>1. El format actual (2025/26)</h3>
        <ul>
          <li><strong>Test</strong>: 5 preguntes, 4 punts. +0,8 si l'encertes, −0,2 si falles, 0 en blanc.</li>
          <li><strong>Problema 1</strong> (3 punts): integrals (fraccions simples, trigonomètriques, àrees).</li>
          <li><strong>Problema 2</strong> (3 punts): EDO (separables, lineals, models).</li>
        </ul>
        <div class="tip"><strong>Matemàtica del test:</strong> a l'atzar entre 5 opcions l'esperança és $0{,}8\cdot\frac15 - 0{,}2\cdot\frac45 = 0$. Si en pots descartar <strong>una</strong>, ja surt a compte arriscar: $0{,}8\cdot\frac14 - 0{,}2\cdot\frac34 = +0{,}05$. Si en descartes dues, $+0{,}13$.</div>
        <p><strong>«Cap de les anteriors és correcta»</strong> és una opció com qualsevol altra: de vegades és la bona. Si el teu resultat no surt a les opcions, abans de marcar-la comprova el càlcul (sovint és la mateixa expressió escrita d'una altra manera, com $e^{-x}$ i $\frac{1}{e^{x}}$).</p>
        <h3>2. Ordre recomanat</h3>
        <ol>
          <li>Les preguntes ràpides de TFC i EDO del test (2–3 min cadascuna).</li>
          <li>Fraccions simples i segon ordre: són mecànics i segurs.</li>
          <li>Àrees (dibuixa sempre un esbós i marca els talls).</li>
          <li>El model aplicat i les demostracions, al final.</li>
        </ol>
        <h3>3. Comprovacions de 10 segons</h3>
        <ul>
          <li>Primitiva: deriva-la mentalment.</li>
          <li>Solució d'EDO: substitueix-la (com a mínim mira el terme dominant).</li>
          <li>Condició inicial: avalua la solució a $x_0$.</li>
          <li>Àrea i volum: han de ser <strong>positius</strong>.</li>
        </ul>
        <h3>4. Errors que més punts costen</h3>
        <ul class="warn-list">
          <li>Àrea: integrar $f - g$ sense separar on es tallen.</li>
          <li>TFC: oblidar la derivada del límit o el signe del límit inferior.</li>
          <li>Fraccions simples: no factoritzar del tot el denominador ($x^{2} - 1$!).</li>
          <li>Segon ordre: oblidar la ressonància, o imposar les condicions inicials abans de sumar $y_p$.</li>
          <li>Lineal: oblidar dividir per $\mu$ també la constant $C$.</li>
          <li>Separable: escriure $e^{x^{2} + C}$ i quedar-se aquí (és $Ce^{x^{2}}$).</li>
        </ul>`
    }
  };

  function getTheory() { return CONTENT; }
  function getSection(id) { return CONTENT[id] || CONTENT.tfc; }
  global.TheoryContent = { getTheory, getSection };
})(typeof window !== 'undefined' ? window : globalThis);
