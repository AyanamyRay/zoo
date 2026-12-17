class ZooError extends Error {
    constructor(message) {
        super(message);
        this.name = "ZooError";
    }
}

class AnimalError extends ZooError {
    constructor(message) {
        super(message);
        this.name = "AnimalError";
    }
}

class EnclosureError extends ZooError {
    constructor(message) {
        super(message);
        this.name = "EnclosureError";
    }
}

class Animal {
    #name;
    #age;
    #hunger;
    #sick;

    static #totalCount = 0;

    constructor({ name, age }) {
        if (!name || typeof name !== "string") {
            throw new AnimalError("Имя животного обязательно и должно быть строкой");
        }
        if (typeof age !== "number" || age < 0) {
            throw new AnimalError("Возраст должен быть неотрицательным числом");
        }

        this.#name   = name;
        this.#age    = age;
        this.#hunger = 50;
        this.#sick   = false;

        Animal.#totalCount++;
    }

    get name()   { return this.#name; }
    get age()    { return this.#age; }
    get hunger() { return this.#hunger; }
    get sick()   { return this.#sick; }

    get status() {
        if (this.#sick) return "sick";
        if (this.#hunger > 70) return "hungry";
        return "ok";
    }

    set sick(value) {
        this.#sick = Boolean(value);
    }

    get species() { return "Animal"; }
    get foodType() { return "еда"; }

    makeSound() {
        throw new AnimalError("makeSound() должен быть переопределён");
    }

    feed() {
        if (this.#sick) {
            throw new AnimalError(`${this.#name} болеет, кормление невозможно`);
        }
        this.#hunger = Math.max(0, this.#hunger - 30);
        return `${this.#name} (${this.species}) поел(а) ${this.foodType}. Голод: ${this.#hunger}`;
    }

    tick() {
        this.#hunger = Math.min(100, this.#hunger + 10);
    }

    describe() {
        return `${this.species} "${this.#name}", ${this.#age} лет, статус: ${this.status}`;
    }

    static getTotalCount() {
        return Animal.#totalCount;
    }
}

class Mammal extends Animal {
    get species() { return "Млекопитающее"; }
    get foodType() { return "мясо/растения"; }

    makeSound() {
        return `${this.name}: рычит/мычит`;
    }
}

class Bird extends Animal {
    #canFly;

    constructor({ name, age, canFly = true }) {
        super({ name, age });
        this.#canFly = canFly;
    }

    get species() { return "Птица"; }
    get foodType() { return "зёрна/насекомые"; }
    get canFly()   { return this.#canFly; }

    makeSound() {
        return `${this.name}: поёт/чирикает`;
    }
}

class Reptile extends Animal {
    #coldBlooded = true;

    get species() { return "Рептилия"; }
    get foodType() { return "мелкая добыча"; }
    get coldBlooded() { return this.#coldBlooded; }

    makeSound() {
        return `${this.name}: шипит`;
    }
}

class Lion extends Mammal {
    get species() { return "Лев"; }
    get foodType() { return "мясо"; }
    makeSound() { return `${this.name}: РРРРР! 🦁`; }
}

class Elephant extends Mammal {
    get species() { return "Слон"; }
    get foodType() { return "растения"; }
    makeSound() { return `${this.name}: туууу! 🐘`; }
}

class Eagle extends Bird {
    get species() { return "Орёл"; }
    get foodType() { return "мясо"; }
    makeSound() { return `${this.name}: кьярк! 🦅`; }
}

class Penguin extends Bird {
    constructor(opts) {
        super({ ...opts, canFly: false });
    }
    get species() { return "Пингвин"; }
    get foodType() { return "рыба"; }
    makeSound() { return `${this.name}: писк! 🐧`; }
}

class Crocodile extends Reptile {
    get species() { return "Крокодил"; }
    get foodType() { return "мясо"; }
    makeSound() { return `${this.name}: щёлк-щёлк 🐊`; }
}

class Snake extends Reptile {
    get species() { return "Змея"; }
    get foodType() { return "грызуны"; }
    makeSound() { return `${this.name}: сссссс 🐍`; }
}

class Enclosure {
    #animals = [];
    #capacity;

    constructor(capacity = 10) {
        if (typeof capacity !== "number" || capacity <= 0) {
            throw new EnclosureError("Вместимость вольера должна быть положительным числом");
        }
        this.#capacity = capacity;
    }

    get capacity() { return this.#capacity; }
    get size()     { return this.#animals.length; }
    get animals()  { return [...this.#animals]; }

    add(animal) {
        if (!(animal instanceof Animal)) {
            throw new EnclosureError("В вольер можно поместить только животное");
        }
        if (this.#animals.length >= this.#capacity) {
            throw new EnclosureError(`Вольер переполнен (${this.#capacity})`);
        }
        if (this.#animals.some(a => a.name === animal.name)) {
            throw new EnclosureError(`Животное с именем "${animal.name}" уже в вольере`);
        }
        this.#animals.push(animal);
        return animal;
    }

    remove(name) {
        const index = this.#animals.findIndex(a => a.name === name);
        if (index === -1) {
            throw new EnclosureError(`Животное "${name}" не найдено`);
        }
        return this.#animals.splice(index, 1)[0];
    }

    find(name) {
        return this.#animals.find(a => a.name === name) || null;
    }

    feedAll() {
        const results = [];
        for (const animal of this.#animals) {
            try {
                results.push({ ok: true,  message: animal.feed() });
            } catch (e) {
                results.push({ ok: false, message: e.message });
            }
        }
        return results;
    }

    makeAllSounds() {
        return this.#animals.map(a => a.makeSound());
    }

    tickAll() {
        this.#animals.forEach(a => a.tick());
    }

    getStats() {
        const byClass = {};
        let hungry = 0;
        let sick   = 0;

        for (const a of this.#animals) {
            byClass[a.species] = (byClass[a.species] || 0) + 1;
            if (a.hunger > 70) hungry++;
            if (a.sick) sick++;
        }

        return {
            total:    this.#animals.length,
            capacity: this.#capacity,
            hungry,
            sick,
            bySpecies: byClass,
            globalCount: Animal.getTotalCount()
        };
    }
}

const zoo = new Enclosure(8);

const typeMap = {
    lion:      (o) => new Lion(o),
    elephant:  (o) => new Elephant(o),
    eagle:     (o) => new Eagle(o),
    penguin:   (o) => new Penguin(o),
    crocodile: (o) => new Crocodile(o),
    snake:     (o) => new Snake(o)
};

const $ = (id) => document.getElementById(id);

function log(message, cls = "info") {
    const time = new Date().toLocaleTimeString();
    const line = document.createElement("div");
    line.className = cls;
    line.textContent = `[${time}] ${message}`;
    $("log").appendChild(line);
    $("log").scrollTop = $("log").scrollHeight;
}

// Внешний вид карточки для каждого класса
const looks = new Map([
    [Lion,      { emoji: "🦁", css: "lion" }],
    [Elephant,  { emoji: "🐘", css: "elephant" }],
    [Eagle,     { emoji: "🦅", css: "eagle" }],
    [Penguin,   { emoji: "🐧", css: "penguin" }],
    [Crocodile, { emoji: "🐊", css: "crocodile" }],
    [Snake,     { emoji: "🐍", css: "snake" }]
]);

const statusText = { ok: "В порядке", hungry: "Хочет есть", sick: "Болеет" };

function years(n) {
    const forms = { one: "год", few: "года", many: "лет", other: "года" };
    return `${n} ${forms[new Intl.PluralRules("ru").select(n)]}`;
}

function escapeHtml(text) {
    return text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}

function renderEnclosure() {
    const box = $("enclosure");
    box.innerHTML = "";

    const animals = zoo.animals;
    if (animals.length === 0) {
        box.innerHTML = '<div class="empty">Вольер пуст. Добавьте первое животное в форме «Новое животное».</div>';
    } else {
        animals.forEach(a => {
            const look = looks.get(a.constructor);
            const name = escapeHtml(a.name);
            const card = document.createElement("article");
            card.className = `animal-card ${look.css}${a.sick ? " is-sick" : ""}`;
            card.innerHTML = `
                <div class="habitat">
                    <span class="emoji" aria-hidden="true">${look.emoji}</span>
                    <span class="status ${a.status}">${statusText[a.status]}</span>
                </div>
                <div class="body">
                    <div>
                        <div class="name">${name}</div>
                        <div class="meta">${a.species}, ${years(a.age)}</div>
                    </div>
                    <div>
                        <div class="hunger"><span>Голод</span><span>${a.hunger} из 100</span></div>
                        <div class="bar${a.hunger > 70 ? " high" : ""}"><i style="width:${a.hunger}%"></i></div>
                    </div>
                    <div class="btns">
                        <button class="ghost" data-action="feed" data-name="${name}">🍖 Корм</button>
                        <button class="ghost" data-action="sound" data-name="${name}">🔊 Голос</button>
                        <button class="ghost" data-action="remove" data-name="${name}" aria-label="Удалить ${name}" title="Удалить">✕</button>
                    </div>
                </div>
            `;
            box.appendChild(card);
        });
    }

    const sel = $("sickId");
    const prev = sel.value;
    sel.innerHTML = "";
    animals.forEach(a => {
        const opt = document.createElement("option");
        opt.value = a.name;
        opt.textContent = `${a.species} «${a.name}»`;
        sel.appendChild(opt);
    });
    if (prev && animals.some(a => a.name === prev)) sel.value = prev;

    renderSummary();
}

function renderSummary() {
    const s = zoo.getStats();
    $("sumTotal").textContent = `${s.total}/${s.capacity}`;
    $("sumHungry").textContent = s.hungry;
    $("sumSick").textContent = s.sick;
}

function renderStats() {
    const s = zoo.getStats();
    const species = Object.entries(s.bySpecies).map(([k, v]) => `${k}: ${v}`).join(", ");
    log(
        `📊 В вольере: ${s.total}/${s.capacity} | голодных: ${s.hungry} | больных: ${s.sick} | всего создано: ${s.globalCount}`,
        "info"
    );
    log(`   по видам: ${species || "никого"}`, "info");
}

$("addBtn").addEventListener("click", () => {
    const type = $("type").value;
    const name = $("name").value.trim();
    const age  = Number($("age").value);

    try {
        const animal = typeMap[type]({ name, age });
        zoo.add(animal);
        log(`✅ Добавлено: ${animal.describe()}`, "ok");
        $("name").value = "";
        renderEnclosure();
    } catch (e) {
        log(`❌ ${e.name}: ${e.message}`, "err");
    }
});

$("feedAllBtn").addEventListener("click", () => {
    log("🍖 Кормим всех...", "info");
    const results = zoo.feedAll();
    results.forEach(r => log(r.message, r.ok ? "ok" : "err"));
    zoo.tickAll();
    renderEnclosure();
});

$("soundAllBtn").addEventListener("click", () => {
    log("🔊 Подаём голос...", "info");
    zoo.makeAllSounds().forEach(s => log(s, "ok"));
});

$("statsBtn").addEventListener("click", renderStats);

$("toggleSickBtn").addEventListener("click", () => {
    const name = $("sickId").value;
    const animal = zoo.find(name);
    if (!animal) {
        log("❌ Животное не выбрано", "err");
        return;
    }
    animal.sick = !animal.sick;
    log(animal.sick
        ? `🤒 ${animal.name} заболел(а)`
        : `💚 ${animal.name} выздоровел(а)`, "warn");
    renderEnclosure();
});

$("clearLogBtn").addEventListener("click", () => {
    $("log").innerHTML = "";
});

$("enclosure").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const { action, name } = btn.dataset;
    const animal = zoo.find(name);
    if (!animal) return;

    try {
        if (action === "feed") {
            log(animal.feed(), "ok");
            zoo.tickAll();
            renderEnclosure();
        } else if (action === "sound") {
            log(animal.makeSound(), "ok");
        } else if (action === "remove") {
            zoo.remove(name);
            log(`🗑️ Удалено: ${name}`, "warn");
            renderEnclosure();
        }
    } catch (e) {
        log(`❌ ${e.name}: ${e.message}`, "err");
    }
});

(function seed() {
    try {
        zoo.add(new Lion({ name: "Лео", age: 5 }));
        zoo.add(new Elephant({ name: "Дамбо", age: 12 }));
        zoo.add(new Eagle({ name: "Кузя", age: 4 }));
        zoo.add(new Penguin({ name: "Пин", age: 2 }));
        zoo.add(new Crocodile({ name: "Крок", age: 7 }));
        zoo.add(new Snake({ name: "Каа", age: 3 }));
        log("✅ Стартовый набор животных добавлен", "ok");
    } catch (e) {
        log(`❌ ${e.name}: ${e.message}`, "err");
    }
    renderEnclosure();
})();