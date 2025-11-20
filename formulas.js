// HKDSE Physics Formulas Database
const physicsFormulas = {
    mechanics: [
        {
            id: 'm1',
            question: '速度的定義公式',
            description: '速度 = 位移 / 時間',
            formula: 'v = s/t',
            variants: ['v=s/t', 'v = s / t', 'v=s÷t'],
            hint: '速度(v)等於位移(s)除以時間(t)',
            symbols: 'v: 速度, s: 位移, t: 時間'
        },
        {
            id: 'm2',
            question: '加速度的定義公式',
            description: '加速度 = 速度變化 / 時間',
            formula: 'a = (v-u)/t',
            variants: ['a=(v-u)/t', 'a = (v - u) / t', 'a=(v-u)÷t'],
            hint: '加速度(a)等於速度變化除以時間',
            symbols: 'a: 加速度, v: 末速度, u: 初速度, t: 時間'
        },
        {
            id: 'm3',
            question: '牛頓第二定律',
            description: '力 = 質量 × 加速度',
            formula: 'F = ma',
            variants: ['F=ma', 'F = m × a', 'F=m*a'],
            hint: '力(F)等於質量(m)乘以加速度(a)',
            symbols: 'F: 力, m: 質量, a: 加速度'
        },
        {
            id: 'm4',
            question: '重量公式',
            description: '重量 = 質量 × 重力加速度',
            formula: 'W = mg',
            variants: ['W=mg', 'W = m × g', 'W=m*g'],
            hint: '重量(W)等於質量(m)乘以重力加速度(g)',
            symbols: 'W: 重量, m: 質量, g: 重力加速度'
        },
        {
            id: 'm5',
            question: '動量公式',
            description: '動量 = 質量 × 速度',
            formula: 'p = mv',
            variants: ['p=mv', 'p = m × v', 'p=m*v'],
            hint: '動量(p)等於質量(m)乘以速度(v)',
            symbols: 'p: 動量, m: 質量, v: 速度'
        },
        {
            id: 'm6',
            question: '運動方程式(1)',
            description: 'v = u + at',
            formula: 'v = u + at',
            variants: ['v=u+at', 'v = u + a × t', 'v=u+a*t'],
            hint: '末速度 = 初速度 + 加速度×時間',
            symbols: 'v: 末速度, u: 初速度, a: 加速度, t: 時間'
        },
        {
            id: 'm7',
            question: '運動方程式(2)',
            description: 's = ut + (1/2)at²',
            formula: 's = ut + (1/2)at^2',
            variants: ['s=ut+(1/2)at^2', 's = ut + 0.5at^2', 's=ut+1/2at^2', 's=ut+(1/2)at²'],
            hint: '位移 = 初速度×時間 + 二分之一×加速度×時間平方',
            symbols: 's: 位移, u: 初速度, a: 加速度, t: 時間'
        },
        {
            id: 'm8',
            question: '運動方程式(3)',
            description: 'v² = u² + 2as',
            formula: 'v^2 = u^2 + 2as',
            variants: ['v^2=u^2+2as', 'v²=u²+2as', 'v*v=u*u+2as'],
            hint: '末速度平方 = 初速度平方 + 2×加速度×位移',
            symbols: 'v: 末速度, u: 初速度, a: 加速度, s: 位移'
        }
    ],

    waves: [
        {
            id: 'w1',
            question: '波速公式',
            description: '波速 = 頻率 × 波長',
            formula: 'v = fλ',
            variants: ['v=fλ', 'v = f × λ', 'v=f*λ', 'v=flambda'],
            hint: '波速(v)等於頻率(f)乘以波長(λ)',
            symbols: 'v: 波速, f: 頻率, λ: 波長'
        },
        {
            id: 'w2',
            question: '週期與頻率的關係',
            description: '頻率 = 1 / 週期',
            formula: 'f = 1/T',
            variants: ['f=1/T', 'f = 1 / T', 'f=1÷T'],
            hint: '頻率(f)等於1除以週期(T)',
            symbols: 'f: 頻率, T: 週期'
        },
        {
            id: 'w3',
            question: '折射定律(斯涅爾定律)',
            description: 'n₁sinθ₁ = n₂sinθ₂',
            formula: 'n1sinθ1 = n2sinθ2',
            variants: ['n1sinθ1=n2sinθ2', 'n1 sin θ1 = n2 sin θ2'],
            hint: '第一介質折射率×入射角正弦 = 第二介質折射率×折射角正弦',
            symbols: 'n: 折射率, θ: 角度'
        },
        {
            id: 'w4',
            question: '折射率公式',
            description: '折射率 = 真空中光速 / 介質中光速',
            formula: 'n = c/v',
            variants: ['n=c/v', 'n = c / v', 'n=c÷v'],
            hint: '折射率(n)等於真空中光速(c)除以介質中光速(v)',
            symbols: 'n: 折射率, c: 真空中光速, v: 介質中光速'
        }
    ],

    electricity: [
        {
            id: 'e1',
            question: '歐姆定律',
            description: '電壓 = 電流 × 電阻',
            formula: 'V = IR',
            variants: ['V=IR', 'V = I × R', 'V=I*R'],
            hint: '電壓(V)等於電流(I)乘以電阻(R)',
            symbols: 'V: 電壓, I: 電流, R: 電阻'
        },
        {
            id: 'e2',
            question: '電功率公式(1)',
            description: '功率 = 電壓 × 電流',
            formula: 'P = VI',
            variants: ['P=VI', 'P = V × I', 'P=V*I'],
            hint: '功率(P)等於電壓(V)乘以電流(I)',
            symbols: 'P: 功率, V: 電壓, I: 電流'
        },
        {
            id: 'e3',
            question: '電功率公式(2)',
            description: 'P = I²R',
            formula: 'P = I^2R',
            variants: ['P=I^2R', 'P = I²R', 'P=I*I*R'],
            hint: '功率(P)等於電流平方(I²)乘以電阻(R)',
            symbols: 'P: 功率, I: 電流, R: 電阻'
        },
        {
            id: 'e4',
            question: '電功率公式(3)',
            description: 'P = V²/R',
            formula: 'P = V^2/R',
            variants: ['P=V^2/R', 'P = V² / R', 'P=V*V/R'],
            hint: '功率(P)等於電壓平方(V²)除以電阻(R)',
            symbols: 'P: 功率, V: 電壓, R: 電阻'
        },
        {
            id: 'e5',
            question: '電能公式',
            description: '電能 = 功率 × 時間',
            formula: 'E = Pt',
            variants: ['E=Pt', 'E = P × t', 'E=P*t'],
            hint: '電能(E)等於功率(P)乘以時間(t)',
            symbols: 'E: 電能, P: 功率, t: 時間'
        },
        {
            id: 'e6',
            question: '電荷量公式',
            description: '電荷量 = 電流 × 時間',
            formula: 'Q = It',
            variants: ['Q=It', 'Q = I × t', 'Q=I*t'],
            hint: '電荷量(Q)等於電流(I)乘以時間(t)',
            symbols: 'Q: 電荷量, I: 電流, t: 時間'
        }
    ],

    energy: [
        {
            id: 'en1',
            question: '功的定義',
            description: '功 = 力 × 距離',
            formula: 'W = Fs',
            variants: ['W=Fs', 'W = F × s', 'W=F*s'],
            hint: '功(W)等於力(F)乘以距離(s)',
            symbols: 'W: 功, F: 力, s: 距離'
        },
        {
            id: 'en2',
            question: '功率的定義',
            description: '功率 = 功 / 時間',
            formula: 'P = W/t',
            variants: ['P=W/t', 'P = W / t', 'P=W÷t'],
            hint: '功率(P)等於功(W)除以時間(t)',
            symbols: 'P: 功率, W: 功, t: 時間'
        },
        {
            id: 'en3',
            question: '動能公式',
            description: '動能 = (1/2) × 質量 × 速度²',
            formula: 'KE = (1/2)mv^2',
            variants: ['KE=(1/2)mv^2', 'KE = 0.5mv^2', 'KE=1/2mv^2', 'KE=(1/2)mv²'],
            hint: '動能等於二分之一乘以質量乘以速度平方',
            symbols: 'KE: 動能, m: 質量, v: 速度'
        },
        {
            id: 'en4',
            question: '重力位能公式',
            description: '重力位能 = 質量 × 重力加速度 × 高度',
            formula: 'PE = mgh',
            variants: ['PE=mgh', 'PE = m × g × h', 'PE=m*g*h'],
            hint: '重力位能等於質量乘以重力加速度乘以高度',
            symbols: 'PE: 重力位能, m: 質量, g: 重力加速度, h: 高度'
        },
        {
            id: 'en5',
            question: '效率公式',
            description: '效率 = (有用能量輸出 / 總能量輸入) × 100%',
            formula: 'η = (Eout/Ein) × 100%',
            variants: ['η=(Eout/Ein)×100%', 'η = (Eout / Ein) * 100%'],
            hint: '效率等於輸出能量除以輸入能量乘以100%',
            symbols: 'η: 效率, Eout: 輸出能量, Ein: 輸入能量'
        }
    ],

    radiation: [
        {
            id: 'r1',
            question: '愛因斯坦質能方程',
            description: '能量 = 質量 × 光速²',
            formula: 'E = mc^2',
            variants: ['E=mc^2', 'E = m × c^2', 'E=mc²'],
            hint: '能量(E)等於質量(m)乘以光速平方(c²)',
            symbols: 'E: 能量, m: 質量, c: 光速'
        },
        {
            id: 'r2',
            question: '光子能量公式',
            description: '能量 = 普朗克常數 × 頻率',
            formula: 'E = hf',
            variants: ['E=hf', 'E = h × f', 'E=h*f'],
            hint: '光子能量(E)等於普朗克常數(h)乘以頻率(f)',
            symbols: 'E: 能量, h: 普朗克常數, f: 頻率'
        },
        {
            id: 'r3',
            question: '半衰期公式',
            description: 'N = N₀(1/2)^(t/T)',
            formula: 'N = N0(1/2)^(t/T)',
            variants: ['N=N0(1/2)^(t/T)', 'N = N0 × (1/2)^(t/T)'],
            hint: '剩餘原子數 = 初始原子數 × (1/2)^(時間/半衰期)',
            symbols: 'N: 剩餘原子數, N₀: 初始原子數, t: 時間, T: 半衰期'
        }
    ]
};

// Get random formula from a category
function getRandomFormula(category) {
    const formulas = physicsFormulas[category];
    if (!formulas || formulas.length === 0) return null;
    return formulas[Math.floor(Math.random() * formulas.length)];
}

// Get all categories
function getAllCategories() {
    return Object.keys(physicsFormulas);
}

// Get category name in Chinese
function getCategoryName(category) {
    const names = {
        mechanics: '力學',
        waves: '波動',
        electricity: '電學',
        energy: '能量',
        radiation: '輻射及核能'
    };
    return names[category] || category;
}
