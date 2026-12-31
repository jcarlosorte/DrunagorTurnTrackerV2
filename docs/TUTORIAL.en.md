# Complete Chronicles of Drunagor Turn Tracker Tutorial

> **Beginner guide · 2026 edition**  
> This guide explains how to use the application. It does not replace the *Chronicles of Drunagor* rulebook. The app tracks the game state and automates part of the setup; rules, decisions and exceptions remain the table's responsibility.

> **Español:** [Leer el tutorial en español](TUTORIAL.md)

---

## 1. What this application is

**Chronicles of Drunagor Turn Tracker** is a digital companion for running *Chronicles of Drunagor* games. It brings together:

- The **initiative order**.
- The **current turn**, round and timer.
- Heroes, companions, pets and followers.
- Enemies, commanders, overlords, bosses and fallen heroes.
- Runes, bag, track, stacks, nodes and areas.
- The scenario monster and its incursion and defense cards.
- Conditions, immunities, health and action cubes.
- Campaign cutscenes and automatic chapter setup.
- Local saves, export and import.

### First things to know

| Concept | Meaning |
|---|---|
| **Local-first** | Everything is stored in your browser. There is no account or server. |
| **No installation** | It runs as a web page on phone, tablet or computer. |
| **Unofficial** | It is a personal tool, not an official game product. |
| **Private data** | Games do not sync across devices unless you export and import the JSON file. |
| **The app does not decide for you** | It does not validate every game rule; it records and helps prepare the table. |

> **Tip:** export your game before an important session. Browser storage can be cleared when you clean site data or change devices.

---

## 2. Overall flow

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'ui-sans-serif, system-ui, sans-serif','primaryColor':'#052e2b','primaryTextColor':'#ecfdf5','primaryBorderColor':'#34d399','lineColor':'#fbbf24','secondaryColor':'#1e1b4b','tertiaryColor':'#0f172a'}}}%%
flowchart TD
    subgraph PREP["⚙️ SETUP"]
      direction LR
      A["🏠 Home"] --> B{"First time?"}
      B -->|Yes| C["🛠️ Configure environment"]
      B -->|No| D["📂 Continue game"]
      C --> E["⚔️ Create game"]
      D --> E
      E --> F["📜 Campaign"]
      F --> G["🦸 Heroes"]
      G --> H["🎯 Roles"]
      H --> I["👹 Enemies"]
    end
    subgraph PLAY["🎲 ADVENTURE"]
      direction LR
      J["🗺️ Initiative board"] --> K["⏳ Turn loop"]
      K --> L["🧰 Support menus"]
      L --> K
      K --> M["🔥 Events and effects"]
      M --> K
    end
    subgraph CAMP["🏕️ CAMPAIGN"]
      direction LR
      N["📖 Story and camp"] --> O["💾 Saves"]
      O --> P["📤 Export / import"]
    end
    I --> J
    J --> N
    K --> N
    classDef prep fill:#0f2a2a,stroke:#34d399,color:#ecfdf5,stroke-width:1px
    classDef play fill:#1e1b4b,stroke:#a78bfa,color:#f5f3ff,stroke-width:1px
    classDef meta fill:#3b1f0b,stroke:#fbbf24,color:#fffbeb,stroke-width:1px
    class A,B,C,D,E,F,G,H,I prep
    class J,K,L,M play
    class N,O,P meta
```

### Recommended first-time order

1. **Configure**: language, campaign, expansions and rules.
2. **Create game**: heroes and roles.
3. **Prepare the table**: enemies, runes, scenario and cutscenes.
4. **Play turns** on the board.
5. **Save or export** before closing.

---

## 3. Key concepts before using the board

### 3.1 Campaign, box and expansion

| Level | What it is | Where to choose it |
|---|---|---|
| **Campaign / box** | Base game, Awakenings or Apocalypse | Settings and first game step |
| **Expansion** | Additional content inside a campaign | Settings |
| **Cutscene / chapter** | Specific adventure setup | **Chapters** menu |

Active expansions filter heroes, enemies, cards and cutscenes. If an expansion is inactive, its content does not appear in normal selectors.

> **View other campaigns** lets you inspect another box's content without changing the active game. It does not make that campaign active.

### 3.2 Rules 1.5 and 2.0

Under **Settings → Rules version** you can choose:

- **Automatic**: uses 2.0 when Apocalypse expansions are active; otherwise 1.5.
- **1.5**: original rulebook.
- **2.0**: prepared for Apocalypse.

If you force 1.5 while Apocalypse expansions are active, the app displays a warning.

### 3.3 The initiative board

The board has **11 positions**:

- Role positions: Defender, Support, Leader, Striker and Controller.
- Rune positions: one per color.
- A final generic rune position.

Cards stack **above and below** the central bar. The central line moves independently according to the real space needed by the top and bottom stacks.

### 3.4 Visual codes

| Code / icon | Meaning |
|---|---|
| **MB** | White Monster |
| **MG** | Gray Monster |
| **MN** | Black Monster |
| **Commander** | Enemy with its own deck and PC value |
| **Boss** | Highlighted enemy; appears in the top banner |
| **Overlord** | Special enemy with its own cards |
| **Fallen hero** | Special defeated-hero card |
| **Crown / skull** | Boss or boss mechanic |
| **Round shield** | Immunity |
| **Time token** | Time counter on a card or defense |
| **Color dot** | Rune or generation color |
| **Weapon icon** | Attack Damage |
| **Spell icon** | Spell Damage |

> Do not rely on color alone: the app adds initials, icons and labels so the same state is recognizable without color vision.
> The interface uses the **Drunagor** typeface; in rules text, Attack Damage and Spell Damage terms are accompanied by their icon.

---

## 4. First launch

![Home screen](tutorial/assets/en/01-start.webp)

### What you see

- **Continue game**: only appears when a session is saved in this browser.
- **Start**: resets the board and keeps your configuration.
- **Configure**: language, campaign, expansions and rules.
- **Games**: save, load, export and import.
- **Tutorial**: the short built-in guide.
- **Language selector** in the top-right corner.
- **Changelog**: a button in the home page footer that opens the important milestones of each version in your language.

### First-time steps

1. Press **Configure**.
2. Enable the expansions you own.
3. Choose the rules version.
4. Return home.
5. Press **Start**.
6. Choose campaign, heroes, roles and enemies.
7. Confirm to enter the board.

> **Suggested screenshot:** home screen with arrows pointing to Configure, Games, Tutorial and the language selector.

---

## 5. Configuring the environment

![Campaign and expansion settings](tutorial/assets/en/02-settings.webp)

### 5.1 Language and hero management

- Change the language from the top bar.
- **Hero management** enables or disables advanced hero editing.
- Settings are remembered on this device.

### 5.2 Expansions

Each expansion appears as a card with image, icon and name:

- **Green border and ✓**: active.
- **Gray border**: inactive.
- **Dimmed card**: unavailable.

Active expansions determine:

- Available heroes.
- Available enemies and commanders.
- Rune and incursion cards.
- Visible cutscenes.
- Special decks.

### 5.3 Rules version

Choose a specific version or leave **Automatic**. If Apocalypse and 1.5 conflict, a warning appears.

### 5.4 Games from settings

The **Games** section opens the same save panel as `/saves`, without leaving settings.

> **Suggested screenshot:** one active and one inactive expansion, with callouts for the green check and the rules warning.

---

## 6. Creating a game step by step

![Game setup wizard](tutorial/assets/en/03-setup.webp)

Game creation has **four steps**:

```mermaid
flowchart LR
    A[1. Campaign] --> B[2. Heroes]
    B --> C[3. Roles]
    C --> D[4. Enemies]
    D --> E[Confirm and play]
```

### Step 1 — Campaign

Choose the box you are playing:

- Chronicles of Drunagor (base game).
- Chronicles of Drunagor - Awakenings.
- Chronicles of Drunagor - Apocalypse, when available.

Only unlocked campaigns can be selected.

### Step 2 — Heroes

- Select **up to 5 heroes**.
- Search filters by name.
- Sort by **class** or **name**.
- Heroes are grouped by class with icon and color.
- Selected heroes have a green border.

If you try to add a sixth hero, the app warns you and does not add it.

### Step 3 — Roles

Every hero must have a dungeon role before continuing.

- Roles sharing the same board position are incompatible.
- Assigning one frees the opposite role if it was occupied.
- You may leave a hero without a role while editing, but you cannot confirm.

### Step 4 — Enemies

You can configure:

- Specific enemies.
- Quick selection by expansion.
- Random enemies.
- Allowed colors.
- Allowed behaviors: Standard, Alternative, Complex.

This enemy selection is a **candidate pool** for random summons; it does not mean every enemy is already on the board.

### Confirm

**Confirm** validates:

- At least one hero.
- Every hero has a role.
- Enemies and behaviors are valid.

If something is missing, the app moves you to the right step and shows a message.

> **Suggested screenshot:** the four header steps, active step highlighted, and the summary at the bottom.

---

## 7. Board anatomy

![Initiative board](tutorial/assets/en/04-board.webp)

### 7.1 Top menu bar

| Menu | Purpose |
|---|---|
| **Enemies** | Add random or manual enemies, commanders, bosses and overlords |
| **Runes** | Rune cards, bag, track, manifest and mechanics |
| **Nodes** | Stacks, nodes, areas, generation points, keys and rescue |
| **Scenario** | Scenario monster, incursion and defense |
| **Allies** | Companions, pets, followers and Cohort companions |
| **Events** | Surprises, special decks and mechanics |
| **Chapters** | Acts, chapters and cutscenes grouped by expansion |
| **Game menu** | Saves, settings, camp, sequential adventure and restart |

On narrow screens, the top-bar buttons scroll horizontally inside their own container, so all menus remain reachable without being covered by the **Game menu** button.

### 7.2 Board toolbar

- **Turn panel**: centered with the board, with round, thumbnail, type, name, timer and actions.
- **Board / List**: a single icon inside the right-hand controls, between show/hide controls and the bag; its shape reflects the active view.
- **Density**: compact cards.
- **Simplified view**: enemies as compact tokens.
- **Overlap**: reduce spacing between cards.
- **Zoom**: zoom the board in or out.
- **Presentation mode**: hide part of the interface.
- **Panels below**: move side panels below.
- **Track controls**: show or hide controls.
- **Rune Bag**: quick access to bag status.
- **History / Turns / Dice**: lookup tools.

### 7.3 Turn panel

- Compact panel integrated into the top toolbar and centered with the board, not with the full bar: opening or closing menus does not shift it.
- It takes at most half the width and keeps every element on one line; **Undo turn** and **Next Turn** live inside the panel.
- Shows the **round**, a **thumbnail** and **name** of the active entity (hero, enemy, companion, follower, rune or event), the **timer** and the action buttons.
- It does not show the internal turn number; the type and name identify the activation.

### 7.4 Main area

- The **central bar** is the initiative line.
- Hero and enemy cards stack above or below according to their position.
- The **active turn** is highlighted with an arrow and border.
- Top and bottom stacks adapt independently.
- The **boss banner** appears above the board when a boss is active.
- **Mechanic notices** stack directly above the board.
- Each hero card shows **floating badges** for auras, shared outcomes and statuses. Hovering or focusing a badge opens the list of names for each category; only categories with content appear.
- Hovering any stacked card scales it and brings it to the front of its column so it can be seen in full. Moving away or onto another card restores its original position.

### 7.5 Side panel

- **Rune Bag**: drawn, total and available colors.
- Area counters and controls.
- Access to history and other panels.

### 7.6 Bottom area

- Carousel with **Previous**, **Current turn** and **Next**.
- Each card shows the entity **thumbnail**, type and name.
- The carousel can be hidden from **Track controls**.
- The **Visible turns** selector lets you show 3 to 8 cards (previous, current and future).
- When extra turns are queued, the carousel expands automatically to show them all and labels them **Additional**.
- From an enemy expanded sheet, the **Add Activation** button queues one extra activation of that monster, like those of the **Acceleration** card, in the order you press it; the sheet stays open.

> **Suggested screenshot:** board with one hero, two enemies, one rune and the boss banner; number menus, toolbar, stacks, bag and carousel.

---

## 8. The game loop

```mermaid
stateDiagram-v2
    [*] --> Round
    Round --> CurrentTurn
    CurrentTurn --> ResolveActions
    ResolveActions --> NextTurn
    NextTurn --> CurrentTurn
    NextTurn --> EndOfRound
    EndOfRound --> Round
```

### 8.1 Start a round

When you enter the board:

- The round starts at the first valid position.
- The timer starts when there is an active turn.
- The top panel shows whose turn it is; the bottom carousel adds previous and next with thumbnails.

### 8.2 Resolve the turn

During the turn:

1. Identify the **current turn** in the carousel or arrow.
2. Apply the actions and conditions at the table.
3. Use menus to add enemies, runes, cards or changes.
4. Update health, conditions and cubes from the cards.
5. Check active notices before moving on.

The app **does not resolve combat or dice**; it records state so the table does not lose track.

### 8.3 Next turn

Press **Next Turn**:

- The marker advances to the next active entity.
- Extra turns in the queue are respected.
- The **Add Activation** button on the enemy sheet queues those extra turns; the carousel shows them marked as **Additional** and respects the order in which they were added.
- After the last entity, a new round begins.

### 8.4 Undo

**Undo turn** returns to the previous initiative cursor state. It is useful when you press Next by mistake.

### 8.5 Timer

- Turn time is shown as `mm:ss`.
- It turns red after **5:00**.
- History shows accumulated hero times.

### 8.6 History

History stores up to **300 events**:

- Enemy summons.
- Cards and runes.
- Relevant changes.
- Scenario events.

Fixed enemy summons show their per-type icon, their counter and the enemy’s name on the color of their ring, without a per-color badge; they do not increment the per-color counter (N1, G1) of random summons, which keep their badge and name.

You can filter by type or search text.

> **Suggested screenshot:** three shots: current turn, next turn and new round, with arrows to the board cursor and timer.

---

## 9. Support menus

### 9.1 Enemies

![Enemies menu](tutorial/assets/en/07-enemies.webp)

Two main areas:

#### Random enemies

- Choose color and behavior.
- The app picks an enemy from the expansions and versions checked under **Included expansions** and **Included behaviors**; everything else is excluded from the draw.
- **Scenario monsters** (special appearances, minions and scenario commanders) do not appear under **View included enemies** and never enter the random draw.
- When a scenario monster is selected, its equivalent **base monster** also leaves the draw. Without a selected scenario it becomes available again.
- Random enemies form a candidate pool.

#### Manual enemies

Search and filter by:

- Campaign.
- Scenario monster type (commander, scenario, minion, etc.), only when opening the selector from **Scenario**.
- Name.

The access button keeps its color as an implicit filter: **Boss** shows bosses, **Overlord** its cards, and so on. Category badges under the name appear only for minion, commander and scenario, using that type’s color.

When an enemy is added:

- It is placed in a free board position.
- It receives a color ring.
- It is recorded in history.

#### Commanders

When adding a commander, the app asks for the **PC value** and the **health multiplier**. Health is calculated as **(PC + multiplier × number of heroes) × base health**. It also lets you choose a manual or random deck; a commander created with a custom deck keeps using that deck in its sheet.

The commander sheet includes the **Attack deck** panel:
- **Draw 1** adds an attack card to the board, in the commander's rune position.
- **Shuffle and draw** returns that commander's attack cards from the board and the discard pile, shuffles them and deals as many as there are heroes.
- It shows only the number of remaining cards.
- The deck state, discard pile and selected deck are saved with the game.

The same panel is reused by **overlords**, **fallen heroes** and **bosses**. On bosses it appears below the image, inside the left column; health stays in a shared lower row.

#### Bosses

Bosses may ask for:

- **Trauma cubes**.
- **Curse cubes**.

The resulting health uses the boss's own values. Some bosses have additional consequence questions.

Apocalypse horsemen with an attack deck show their cards in the boss sheet. Keywords are highlighted and **X** is calculated from the runes of the card's color. Cards equivalent to Link/Unlink Node and Mounted Charge act on active Darkness Nodes, and **Order of the Lady of War** lets you summon Garoth Specters while respecting the usual limits of 4 per enemy and 12 in total.

#### Double-faced cards

Some enemies have face A and B. Click the card to open its sheet and flip it. Face B may change values and abilities.

#### Risk zone

At the end of the menu, destructive actions require confirmation:

- Reset enemies.
- Clear enemies from the board.

---

### 9.2 Runes

![Runes menu](tutorial/assets/en/06-runes.webp)

The menu has:

1. **Rune cards**.
2. **Bag status**.
3. **Add to track / manifest / Stirring Darkness**.
4. **Risk zone**.

#### Rune cards

Includes cards such as:

- Darkness Hunting.
- Wermunggdir's Assault.
- The Undead King Haunting.
- Invaded.
- Awakenings runes.

Each card can be added by face A or B when available. The app prevents incompatible duplicates where appropriate.

#### Bag and track

- **Drawn**: tiles already taken from the bag.
- **Total**: initial available total.
- Each color shows remaining tiles.

#### Add rune to track

Add a tile of a specific color or a random tile.

#### Stirring Darkness

Add X runes of each color to the track at once. You can choose from 1 to 6; if a color does not have enough tiles in the bag, the available ones are added.

#### Manifest

Place a manifested rune through the app flow.

#### Rune mechanics

- **Haunting**: activates the Undead King mechanic.
- **Invaded**: activates the invasion mechanic.
- **Host Monster**: passive rune draw when defeating enemies.

These mechanics show a notice above the board and only appear in their campaign.

#### Risk zone

- Remove rune from track.
- Remove rune from bag.
- Reset runes.

Destructive actions require confirmation.

---

### 9.3 Nodes and areas

The **Nodes** menu groups:

- **Rune stacks**.
- **Concentrated stacks / fog**.
- **Darkness Nodes**.
- **Area control**:
  - Barricades.
  - Spawn points.
  - Rune keys.
  - Villager rescue.

Each panel lets you add, activate, remove or resolve. The final risk zone resets the menu mechanics.

---

### 9.4 Scenario

The **Scenario** menu contains:

- **Scenario monster**: choose one available for the campaign.
- **Monster Incursion**: add the card and its effects.
- **Defense**: add the defense card with a time marker.

The monster selection affects some incursion cards. If a card needs a monster and none is selected, the button is disabled.

In Apocalypse, several different incursion cards can be active at once (up to 3 scenario cards). Each card that needs a scenario monster stores its own, and it can be changed to another allowed monster from the card's expanded view, under the Time Token panel; changing it releases the previous monster if no other card uses it. The **Scenario** menu lists the selected monsters, their linked incursion cards and the base enemies excluded from the random draw.

Under **Selected**, the app also shows the equivalent **base monster** with a note that it will not be summoned. While that scenario is active, the base monster is excluded from the random draw; removing the scenario makes it available again.

In **Apocalypse**, the **Final Incursion** and **Empyrean Incursion** cards are also available. Final requires an active **Generation token** of the manifested color; Empyrean requires a **rune pile** and lets you choose which one. Empyrean face A summons a random white Minion. If no token or pile is available, nothing is summoned, but the card still flips.

Valid **rune piles** include both Darkness piles and active **Darkness Nodes**. Cards such as **Incursion Atroz** therefore count an active Darkness Node containing the manifested rune.

The **Warrior’s Den** card flips at the end of its turn, including when added from the menu. When its turn resolves it summons automatically: face A brings Garoth Specters based on the number of heroes (1–2: 1, 3–4: 2, 5: 3), respecting the limits of 4 per enemy and 12 in total; face B uses the Hellscarian Enemy/Ally and Umbralian Enemy/Ally Outcomes to summon an enemy or a Cohort companion. Outcomes are checked when the turn of face B begins for the first time, not when the card flips; missing answers are asked once and affirmative answers are saved. Enemy/Ally pairs are mutually exclusive. The manual summon buttons remain available. If the drawn rune for that summon is blue, the Leader chooses one of the available Generation tokens.

The final **risk zone** removes:

- The scenario monster.
- Incursion cards.
- Defense cards.

> **Suggested screenshot:** Scenario menu with a selected monster, enabled incursion card and risk zone.

---

### 9.5 Allies

The **Allies** menu lets you:

- Add companions.
- Add pets.
- Add followers.
- Add Cohort companions.
- Choose the active hero they are attached to.
- Open their sheet for health, conditions and abilities.
- Reset health and conditions.

On the board, the companion appears **behind its hero** and joins initiative order. Pets use the same card system.

---

### 9.6 Events and special mechanics

This menu activates mechanics that do not belong to a specific cutscene:

- **Buried Surprise**.
- **Host Monster**.
- **Eternal Darkness**.
- **Death Cloud** (Apocalypse).
- **Awakenings special decks**:
  - Corrupt Ship PS.
  - Swan Ship PS.
  - Siege of Limiternia.
  - Eradren Surprise.
- **Death Approaches** from Apocalypse: a 6-card deck made of 1 event card and 5 Pale Death cards, revealed in order at the end of each round, after the Rune Card. The track card is titled “Pale Death” and shows no counter; the side bar uses the card artwork as its background, counts only the 5 death cards and shows the current card’s name (“Event”, “Pale Death - 1”, etc.).
- **Battle for Gil Garoth** from Apocalypse: a 9-card deck enabled from Events only while at least one rune card is active (it is removed automatically when none remain). Each time a rune card draws runes, the next card is revealed and its effect applied: card 1 only shows its text; cards 2/4/6/8 place wounded NPCs in a column under their generation token; cards 3/5/7 summon Champion battalions; and card 9 stays active, summoning Garoth Marksmen and Revenants. Every summon from the deck respects the limits of 4 per enemy and 12 total. NPCs have a **Rescue** button that checks the matching outcome (Hellscarian Ally or Umbralian Ally) and brings in the follower or removes the NPC. The mechanic shows the latest card in the side panel below the rune bag and excludes base Skeleton Archers and Skeleton Knights from random draws while active; the Scenario menu shows that warning together with their base monster.
- **Call to Arms** from Apocalypse: enabled from **Events**, it adds a side panel to the right of the track with a barricade background. It has two columns, **Wounded Hellscarian NPC** and **Wounded Umbralian NPC**, each with its icon and add button; new NPCs stack from top to bottom. Pressing **Rescue** removes the NPC and checks the matching shared Outcome: Hellscarian Ally for the Wounded Hellscarian NPC and Umbralian Ally for the Wounded Umbralian NPC. If it is not recorded, the app asks whether the party has it; when confirmed (or already active), it adds the Outcome and brings in the Cohort companion Avernal Rider or Umbralian Condottieri. If declined, only the NPC is removed. The mechanic can be cleared from the Events risk zone.
- **Unaware Monsters** from Apocalypse: enabled from **Events**, it adds a side panel with the **Unaware** and **Aware** faces, their icons, a button to flip the face and the internal **Take Down** option, off by default, whose explanation appears from an information icon. While **Unaware**, enemies hide their abilities on the expanded card and offer to draw a card from the **Erratic Behavior** deck; while **Aware**, they show their abilities normally. Commander attack cards on the track are hidden while Unaware and are revealed by drawing a card; boss cards are not hidden. **Dreadful Raid** does not activate while Unaware: its turn is skipped without flipping, and it resolves normally while Aware. Summoning a boss switches the mechanic to Aware. If the face is Aware and no enemies remain on the track, it automatically returns to Unaware. The deck shuffles again when exhausted.
- **Polymorph Monster Deck** from Apocalypse: a standalone mechanic enabled from **Events** that shares the 8-card deck with Unaware Monsters. When drawing from an enemy's sheet, if the card is FURY, that Monster activates and gains +2 Attack and +1 Movement; when drawn from the side panel, the card is shown without an associated target. The deck can be shuffled, reset and removed from Events.
- **Shared Lifeline** from Apocalypse: when enabled, it marks the monsters with Health already on the track; special cards without Health and fallen heroes are not marked, and enemies summoned afterwards are not marked either. Marked enemies that reach 0 Health stay on the track, including when their turn arrives, while any marked enemy remains alive; when all marked enemies present are at 0 they are removed simultaneously. Enemies removed by other causes may disappear earlier. Disabling the mechanic removes the marked enemies held at 0 and restores normal rules.
- **Famine Horseman** from Apocalypse: its variants show the **Debilitating Aura** in the boss auras panel, with a **Manifest** button to manifest 1 Rune; in addition, whenever a hero Recovers, the aura manifests 1 Rune and a notice appears on the track. When the Chapter 10 A Spoiled Surprise scene is activated, the app checks the shared **Head Start** status and asks about it if it is not recorded; summoning the Horseman by other means no longer asks. The panel for counting the evasive maneuvers of the encounter appears only while the Famine Horseman - Injured is in play, even if **Head Start** is not recorded. Its five-card deck uses the Famine Horseman artwork as the card background on the track, highlights keywords, calculates X from the runes and reuses Absorb Node on Subjugation and Torrential Charge; Starve to Death resolves the boss conditions and asks how many Resource Tokens are discarded at Range 1 to gain 2 Health per token. The damage counter from Famine's Den (side B) is added to X on the Famine Horseman attack cards, except Starve to Death, and affected cards show an informative badge; boss data on attack cards is preserved and rebuilt after reloading the game.
- **Lorennor and Uldannor Brothers** from Apocalypse: two scenario commanders summoned at once; selecting one also adds the other, and if either is already on the track they are not placed again. They share a single attack deck: cards in the upper half belong to Hero Lorennor and cards in the lower half to Hero Uldannor, so the consequences and effects of each card apply to the brother on that side. Summoning them automatically activates Shared Lifeline and marks both; if the mechanic is already active, they are added to the existing marked enemies without replacing them.
- **War Horseman - Final Encounter** (Apocalypse): when summoned, the app checks the shared Outcomes **Wounded Eye** and **Wounded Paw**. If they are not recorded, it asks whether the party has them; once present or confirmed, it lets you choose one color to return from the meter to the bag: blue or green for Wounded Eye, or orange or red for Wounded Paw. Only the runes of the chosen color are removed, and the Outcome is removed. Each option is independent and can be declined.
- When enabled, the mechanic also appears as a **card on the board**, in the bottom-row Rune position. It shows the title, remaining cards and current card; clicking it opens the revealed card. On its turn it receives the turn border and marker like any entity, and the carousel labels it **Event · Current turn**.

Mechanics display a persistent notice above the board. Some are only available in their campaign; for example, Eternal Darkness belongs to the base game.

> **Suggested screenshot:** Events menu with Eternal Darkness active and its notice above the board.

---

### 9.7 Chapters and cutscenes

![Chapters grouped by expansion](tutorial/assets/en/05-scenes.webp)

The menu is called **Chapters**. The hierarchy is **Act → Chapter → Cutscene**: only Apocalypse uses acts; in the rest, each group shows chapters and, where applicable, cutscenes nested under their chapter. Groups are separated by **game or expansion**:

- Base game.
- Awakenings.
- Luccanor.
- The Dark World.
- Desert of Hellscar.
- Rise of the Undead Dragon.
- Future expansions.
- Apocalypse, grouped by **acts** (Act 1: Pestilence, etc.) with each Horseman's banner as the group icon.

**Act 2: War** includes Chapter 6 (The Lion And The Lamb), Chapter 7 (The Fall) with cutscene 7B (Unearthed Entombment), Chapter 8 (Raiding The Rider's Home) with cutscene 8B (A Liberating Moment) and Chapter 9 (The Grim Carnival). Chapters 8 and 9 are sequential.

**Act 3: Famine** includes Chapter 10 (Spoiled Surprise) with cutscene 10B (A Spoiled Surprise), Chapter 11 (The Hungry Fortress) with cutscene 11B (The Final Ascent) and Chapter 12 (Blackriver’s Liberation) with cutscenes 12B (Plot Twist), 12C (Swallowed Pride) and 12D (The Last Stand). Chapters 11 and 12 are sequential. Chapter 10 enables **Unaware Monsters** in Unaware and Chapter 11 keeps it Aware. Cutscene 10B lets you remove enemies and Darkness Nodes, adds Famine Horsemen - Injured while keeping the tracker and passes the turn to the next Hero; 11B summons the Uldannor and Lorennor Brothers and asks about Ghosts of Past Lives; 12B and 12D deal damage per Hero to the boss and 12C records Swallowed Pride.

Each group:

- Is **collapsed by default**.
- Shows image, name and a chapter/cutscene summary.
- Expands when you click its header.
- Sorts chapters by number. Lettered cutscenes (`02b`, `02c`, `08b`…) are nested under their numeric chapter, which can also be activated separately.
- In Apocalypse, chapters `4A`, `4B` and `5` are independent chapters of the act, not nested cutscenes.

#### Activate a chapter or cutscene

Click a chapter or nested cutscene to apply its setup. Depending on the case, the app may:

- Reset enemies, runes and board.
- Preserve track runes.
- Remove disallowed companions.
- Add enemies based on hero count.
- Add rune or incursion cards.
- Add an active Fog Node.
- Activate a boss.
- Ask about conditions, trauma or curses.

#### Sequential chapters

Some chapters are designed to be played in sequence:

- They keep track runes.
- They clear disallowed conditions.
- They keep trauma and curses.
- They reset enemies or other elements.

The app shows a summary after applying the cutscene.

In **Apocalypse**, sequential chapters apply the sequential adventure rules: they remove nodes and piles, recover action cubes and health, keep only **Inspired** and **Soul Shard** among altered states, discard pets and Cohort companions, heal followers and remaining companions, remove cards and special mechanics, reset the turn and let you redeal the rune meter. Apocalypse cutscenes only appear when playing that campaign with the expansion enabled.

The sequential chapters are chapters 5, 11, 12 and 13 of the base game, chapter 2 of La Ruina de Luccanor and the sequential chapters of Apocalypse (4A, 4B, 5, 8, 9, 11 and 12).

Sequential chapters in any expansion show a **red seal** next to the title. Hovering over the icon shows a summary of what the sequential chapter does. The non-sequential chapter immediately before the start of a sequential succession shows the same seal with a **golden halo** and a tooltip explaining that the following chapter starts the succession. Nested cutscenes do not show this seal and use a lighter color tone than their chapter in the menu.

#### Nested lettered cutscenes

Cutscenes with letters (`01b`, `02b`, `02c`...) are usually continuations and appear under their numeric chapter. Their behavior may vary: some do not reset the board, others do. Always check the summary and confirmations.

> **Important:** activate a cutscene only when you are about to start that chapter. Setup changes the current state.

---

### 9.8 Effects menu

The **Effects** button, right before **Compendium**, gathers everything currently active in the game:

![Effects menu with auras, outcomes and statuses](tutorial/assets/en/11-effects.webp)

- **Auras** (amber): each hero's aura, its capability and full effect.
- **Outcomes** (rose): the party's shared outcomes, including the **Special** badge on *Corrupted Hero*.
- **Statuses** (sky): shared and per-hero statuses, with their `×N` counters.

From each column you can add an effect, expand its details or remove it. The selectors respect the campaign, active expansions and hero role. At the bottom, the **risk zone** offers **Reset effects**, which clears every aura, outcome and status in the game.

> **Tip:** use this menu to review the whole party's effects before a Camp Phase or a chapter change.

### 9.9 Game menu

The **Game menu** brings together:

| Option | Purpose |
|---|---|
| **Games** | Save, load, export and import |
| **Music** | Music controls, when available |
| **View other campaigns** | Show another box's content without changing the game |
| **Home** | Return to the home screen |
| **Back to settings** | Change language, expansions or rules |
| **History** | Open the Story Record: shared objects and campaign log |
| **Camp Phase** | Clear the board, heal the group and save |
| **Sequential Adventure** | Prepare the next chapter while keeping resources |
| **Restart game** | Grouped restart options |

The **Effects** menu is not inside this dropdown: it is the teal button in the top bar, right before **Compendium**.

---

## 10. Heroes, conditions and resources

![Expanded hero sheet](tutorial/assets/en/08-hero-card.webp)

Click a hero card to open its expanded sheet. There you can view and change:

- **Current and maximum health**.
- **Conditions**.
- **Action cubes**.
- **Trauma and curses**.
- **Skills and abilities**.
- **Equipment and items**.
- **Class resources**: Concentration, Ki, Rage, Life Fruit.

### Common conditions

| Condition | Purpose |
|---|---|
| **Shield** | Stackable protection |
| **Ki** | Monk resource |
| **Concentration** | General resource |
| **Life Fruit** | Druid resource |
| **Rage** | Barbarian resource |
| **Entropy** | Special resource |
| **Poison, Burn, Bleed** | Damage conditions |
| **Knockdown, Stun, Slow** | Control conditions |
| **Stealth, Fragile, Restriction** | Defensive or limiting states |

Altered states appear next to hero health and in the expanded sheet. The sheet is split into two areas: everything up to health management, and below it the **Campaign Log**, which groups cubes, abilities, companions, equipment, storage, auras, consequences, conditions and total time with a distinct background.

Each campaign and expansion has its own **aura** catalogue. Each hero can have **only one**: when they receive a Trauma cube or choose another aura, the previous one is removed. The leader chooses their own and party auras; other heroes can only choose individual ones. Some leader auras are private and others are shown to the whole party. During the hero's turn, the track shows a notice with their name, the aura and its capability; party auras also appear during every other hero's turn. The base game includes 20; The Shadow World adds **Determined**; Awakenings adds 32, including **Ancient Spell**, which any hero can choose and which affects the whole party; Apocalypse adds 13 (3 leader and 10 individual), such as **Justiciar** and **Last Stand**. The picker separates content by campaign and expansion.

Bosses can also have **passive auras**: they appear in a panel under their banner and in their expanded sheet. The **Plague Horseman** has **Sickly Aura**; the **War Horseman** has **Imposing Aura**, which **Activates the Minion with the most health** every time a Hero performs **Recover**. If two Minions tie, the party Leader decides which one is activated.

In Apocalypse, the Horsemen use their act's **banner** as a stylized background for their portrait in the boss banner, on the track and in the expanded sheet. The background is adjusted to the boss's horizontal outline with a gradient and the act's accent colour so the artwork blends into the theme.

Shared **Outcomes** can be recorded without limit, are never duplicated and live in the **Story Record**. Most appear in every hero's Campaign Log; those marked as individual are managed only in their leader's or hero's sheet. The base game includes 15, Awakenings 14 and Apocalypse 33; of these, *Deep Wound* is leader-only and *Bitten* is individual. *Corrupted Hero* is special: selecting it appends the hero in the Leader role (“Corrupted Hero - Vorn”). Each campaign uses its own catalogue and the picker groups active expansions.

**Statuses** are separate from altered states. Any number can be held, the same status can be repeated with a counter, and they are removed when the next **Camp Phase** starts. There are 58 base statuses, 7 from the base-game expansions, 33 from Awakenings and 89 from Apocalypse. The leader can choose their own and party statuses; other heroes can only choose individual ones; party statuses are visible in every hero's sheet. Apocalypse adds 67 shared and 22 individual statuses. Some have no capability and show only their name. During the hero's turn, their active statuses appear above the track with their names and a details dropdown. The picker groups base content, each active expansion and each campaign's shared statuses.

### Action cubes

Cubes are spent and recovered during play. The app lets you mark and review them. Camp or hero reset restores them to maximum.

### Companions and followers

- Added from **Allies**.
- Placed behind their hero.
- Have their own health, conditions and sheet.
- Followers use the same flow.
- The menu and sheets are available in Spanish and English: types, aliases, states, notices and buttons are translated.
- The roster is filtered by campaign: the base game shows no followers; **Awakenings** has six and **Apocalypse** has ten (six followers and four **Cohort**). Previewing other campaigns lets you browse all sixteen.
- In Apocalypse, **Robin Rising** lets you choose between the **Wounded** and **Healthy** profiles; the rest have a single profile.
- **Cohort** work like followers on the track and during the turn, but they are not kept between adventures: they are not added to the camp, are not restored with a save, and are removed when the game is restarted. They can be invoked repeatedly and each copy gets its own turn.
- Names, epithets, profiles and abilities change with the interface language.
- The sheet's altered states use icons, counters and ± buttons, just like heroes and enemies.

---

## 11. Enemies, commanders and bosses

Click an enemy card to open its sheet. There you can:

- View health, attack, movement and immunities.
- Change health (bosses also include **−10** and **+10** buttons).
- Add or remove conditions.
- Flip double-faced cards.
- Remove the enemy from the board.

The expanded sheet places **Stats** (health, attack, movement, immunities and abilities) to the right of the portrait and **Statuses** below it. The status panels never scroll: everything is shown and the portrait grows until it matches their height. Immunities use dark chips with their icon and description, abilities are compacted into one column, and the health controls are smaller. The **Enemy ring** menu is collapsible: its header shows the current ring and expands to reveal colours, remove and swap actions.

Immunities gained from attack cards with a **PASSIVE** ability (for example, immunity to Burn from **Inferno**) are also shown on the track card and in the boss banner, not only on the expanded sheet.

### Categories

| Category | App behavior |
|---|---|
| **Rookie / Soldier / Veteran / Champion** | Normal enemies; stack on the board |
| **Commander** | Asks for PC and places attack cards |
| **Overlord** | Uses its own deck |
| **Boss** | Highlighted banner, trauma/curse questions and boss cards |
| **Fallen hero** | Special defeated-hero card |
| **Scenario** | Placed from Scenario menu or a cutscene |

### Bosses with questions

When adding a **Boss** manually from the menu, the app asks whether to clear the **Enemy Initiative Track** or keep its current state. **Clear** removes enemies and placed runes; **Keep current** keeps both. Bosses summoned by a cutscene keep the automatic cleanup.

When summoning a boss, the app may ask for removed cubes:

- **Trauma**: increases health according to the boss value.
- **Curse**: increases health according to the boss value.

Implemented examples:

- **Wermunggdir**: +10 per trauma, +2 per curse.
- **Aral'hezec**: +5 per trauma, +1 per curse.

### Boss banner

When a boss is active, a large card appears above the board with:

- Portrait fitted to the frame.
- Name.
- Health and bar.
- Immunities.
- Access to its sheet.
- Compact/expand button.

### Chained attacks

Some boss cards include “perform all attacks”. The app shows the calculated attacks based on the card rune, for example:

- Dragon Breath.
- Wing Strike.
- Tail Swipe.

The X value is calculated automatically.

> **Suggested screenshot:** boss sheet with portrait, health bar, immunities and attack dropdown.

---

## 12. Runes, darkness and tile economy

The app distinguishes three areas:

1. **Bag**: available tiles.
2. **Board/track**: drawn or placed tiles.
3. **Stacks, nodes and areas**: tiles grouped for specific mechanics.

### Usage rules

- Adding a rune to the track removes a tile from the bag.
- Some actions return tiles; others discard them.
- Track runes can be preserved between sequential chapters.
- Rune cards do not always return to the bag when removed.
- The bag shows per-color totals so mismatches are easy to spot.

### Time Tokens

- At the start of a card's turn with Time Tokens, one token is removed and a notice is shown.
- Heroes, enemies and runes still resolve their mechanics normally.
- On rune and incursion cards you can enable **Skip turn at 0** from their Time Token panel.
- On **Incursion Atroz**, the expanded view offers **Do not flip when its turn starts** to keep the current face when it activates; the Flip button still works manually.
- The option is off by default, so the turn is not skipped.

### Special Mechanic Tokens

- On **Apocalypse** rune and incursion cards, a second purple panel with the **Special Mechanic** icon lets you add, remove or reset its tokens.
- When the card's turn arrives, one token is removed automatically. When the counter reaches 0, a notice is shown.
- There is no skip-turn checkbox: the card still resolves its mechanics normally.
- The counter is also shown as a badge on the track card.

### Stacks and nodes

- **Rune stack**: rune group that can be activated, returned or used in close combat.
- **Concentrated stack / fog**: node with runes and area effects.
- **Darkness Node**: later-campaign mechanic.

### Eternal Darkness

When active:

- All spaces are under Darkness.
- Summoned enemies gain **+2 Attack**.
- Attack is shown as original/modified, for example `5/7`.

It only appears in the base game.

### Death Cloud

Apocalypse special mechanic. While active:

- All Characters lose their Immunity to **POISON**, regardless of its source.
- The immunity disappears from the enemy sheet and from its available conditions as well.
- A persistent notice is shown above the board.
- The state is saved with the game and is cleared on restart.

---

## 13. Saves, export and import

![Saved games screen](tutorial/assets/en/09-saves.webp)

### Autosave

The app automatically saves state in `localStorage`:

- Board.
- Turn and round.
- Enemies.
- Runes and tiles.
- Heroes and conditions.
- Camp: items, party name, story record and shared outcomes.
- Followers recruited at camp. **Cohort** are intentionally excluded: they are neither saved nor restored.

### Manual saves

- Save up to **10 games** with a name.
- Each full save includes configuration, board state, story record and recruited followers.
- **Configuration only** keeps the party name and story record (they live inside configuration), but not the follower roster.
- The top indicator shows used storage.

### Export

Three scopes:

| Export | Content |
|---|---|
| **Full game** | Configuration + board + state + recruited followers |
| **Configuration only** | Campaign, expansions, heroes, roles, enemies, party name and story record |
| **Track only** | Current game state, including recruited followers |

### Import

1. Press **Import JSON**.
2. Select the file.
3. The app validates and sanitizes data against current catalogs.
4. Unknown entries are discarded.
5. Saves from schema versions 1–3 remain compatible; older saves without followers load without them.
6. The save is applied. A full game also restores the recruited follower roster.

### Limitations

- No device synchronization.
- Clearing browser data deletes unsaved games.
- Space is limited; the app warns near the limit.
- **Configuration only** does not include recruited followers: use **full game** to carry everything.

> **Tip:** export a copy before a boss, a campaign change or an important update.

---

## 14. Restart game

Restart options are grouped to avoid too many choices:

| Option | What it resets |
|---|---|
| **Reset runes** | Runes, tiles, stacks, nodes and active mechanics. Enabled by default |
| **Heroes, companions, pets and followers** | Health, conditions, resources and cubes. Disabled by default |
| **Reset enemies** | Enemies, attack cards and scenario monster. Enabled by default |
| **Special Mechanics** | Surprises, decks, cannons, Clear Vision and villagers. Enabled by default |
| **Auras, outcomes and statuses** | Every hero's effects and the party's shared ones. Disabled by default |

By default, **Reset runes**, **Reset enemies** and **Special Mechanics** are checked; heroes and effects are unchecked.

Always reset:

- Turn.
- History.
- Turn session.
- Generation points.
- Magic cannons.
- Siege and Flickering Boar.

**Reset hero** from the expanded sheet also clears the hero's auras, statuses, altered states, trauma and curses, and removes the party's shared outcomes and statuses. To keep effects while restarting the game, uncheck **Auras, outcomes and statuses**.

---

## 15. Story Record and sequential adventure

### Story Record

![Story Record with the Apocalypse record](tutorial/assets/en/10-camp.webp)

The **Story Record** stores shared group objects and the campaign log. It is shared storage, not a shop.

The dialog is ordered from top to bottom: centered party name; campaign story record, rune track and recruited followers; the shared outcomes panel (base game only) next to the selected hero's statuses; and camp objects at the end. **Apocalypse** also shows the **Legacy Trail** (four paths in a 2 × 2 grid, three levels each), the **Hero of Darem** traits (Folk Hero and Knight of Amira are mutually exclusive) and **Repercussions**, with one column per act for custom lines.

The top row adapts to the campaign: **Awakenings** and **Apocalypse** show **Recruited Followers**; Apocalypse always shows it, even when empty, because followers will be added later. The base game hides that block.

### Camp Phase

Camp Phase:

- Clears the board.
- Heals the group.
- Saves the game.
- Keeps hero and role configuration available.

### Sequential Adventure

Sequential Adventure:

- Preserves resources.
- Replaces runes.
- Saves state.
- Lets you continue to the next chapter.

In Apocalypse, the state cleanup removes all altered states except **Soul Shard** (a single-use hero state, maximum 1). In other campaigns, Shield, Ki, Concentration, Life Fruit, Fury and Entropy are preserved.

Use it between chapters when you want to keep progression without starting over.

---

## 16. Visuals, accessibility and performance

### Views

- **Board**: cards stacked around the central bar.
- **List**: compact rows with expandable details.
- **Simplified view**: enemies as small tokens.
- **Presentation mode**: hides secondary controls.
- **Stacked cards**: hovering enlarges the card and brings it to the front of its column; leaving restores its position.
- **Hero badges**: three floating indicators show aura, outcomes and statuses; focusing them reveals the full list.

### Visual settings

- **Zoom**: change board size.
- **Density**: reduce card size and spacing.
- **Overlap**: bring stack cards closer.
- **Panels below**: reorganize on narrow screens.
- **Track controls**: hide the toolbar.

### Accessibility

- The app uses text in addition to color.
- Menus have ARIA labels.
- Buttons expose `aria-pressed` or `aria-expanded`.
- Focus remains visible.
- Language can be changed on the fly.

> **Suggested screenshot:** side-by-side normal, compact and simplified views.

---

## 17. Recommended usage strategies

These are strategies for using the app, not in-game tactics:

1. **Configure once**: expansions and rules version.
2. **Export** before a boss or chapter change.
3. **Use named saves** for “before boss”, “camp” and “end of session”.
4. **Activate a cutscene** only when starting the chapter.
5. **Add the boss last** during cutscene setup.
6. **Use manual enemies** for specific creatures you do not want to randomize.
7. **Check the bag** after every sequential cutscene.
8. **Use simplified view** when many enemies are on the board.
9. **Use presentation mode** on a shared screen.
10. **Export history** if you want a session log.

---

## 18. Common problems

### “I cannot enter the board”

`/init` requires at least one hero. If there are no heroes, the app redirects to setup.

### “I lost my game”

Check:

1. Same browser and device.
2. Site data has not been cleared.
3. Import an exported JSON if available.

### “I cannot see a card or enemy”

- Check active expansions.
- Check the selected campaign.
- Check manual selector filters.
- In Chapters, expand the correct expansion group.

### “A notice is not visible”

Persistent notices stack above the board. If there are several, they display vertically. Scroll to the top of the board if there is a lot of content.

### “The rune bag does not add up”

- Check drawn tiles.
- Check whether a cutscene consumed runes for stacks or spawn points.
- Use the Runes risk zone only when you want to reset the economy.

### “An imported save does not load”

The app validates data. A file from another version may contain unknown entries, which are discarded. Export again from the current version.

### “The app is slow with many cards”

- Enable simplified view.
- Reduce density.
- Lower zoom.
- Close open menus.
- On mobile, use List view.

---

## 19. Quick checklist

### Before the session

- [ ] Correct expansions.
- [ ] Correct rules version.
- [ ] Heroes and roles assigned.
- [ ] Enemies and behaviors configured.
- [ ] Recent save/export.

### Starting a chapter

- [ ] Correct cutscene.
- [ ] Confirm setup summary.
- [ ] Review track runes.
- [ ] Review enemies and boss.
- [ ] Review active notices.

### During the turn

- [ ] Current turn identified.
- [ ] Health and conditions updated.
- [ ] Cubes and resources updated.
- [ ] Timer visible.
- [ ] Next Turn only after the table finishes.

### At the end

- [ ] Save with a name.
- [ ] Export a copy.
- [ ] Note issues in history.
- [ ] Leave state ready to continue.

---

## 20. Figure and screenshot guide

| Figure | File | What it shows | Recommended annotations |
|---|---|---|---|
| 1 | `tutorial/assets/en/01-start.webp` | Home | Continue, Configure, Games, Tutorial, language |
| 2 | `tutorial/assets/en/02-settings.webp` | Expansions | Active/inactive, rules version, saves |
| 3 | `tutorial/assets/en/03-setup.webp` | Setup wizard | Steps, campaign, heroes, roles, enemies |
| 4 | `tutorial/assets/en/04-board.webp` | Board | Menus, toolbar, stacks, bag, carousel |
| 5 | `tutorial/assets/en/05-scenes.webp` | Chapters | Groups with act/chapter/cutscene hierarchy |
| 6 | `tutorial/assets/en/06-runes.webp` | Runes | Cards, bag, track, bulk, risk zone |
| 7 | `tutorial/assets/en/07-enemies.webp` | Enemies | Random, manual, filters, risk zone |
| 8 | `tutorial/assets/en/08-hero-card.webp` | Hero sheet | Health, conditions, cubes, trauma, curses |
| 9 | `tutorial/assets/en/09-saves.webp` | Saves | Save, export, import, history |
| 10 | `tutorial/assets/en/10-camp.webp` | Camp | Party, story, runes, followers, Legacy, Daren, Repercussions |

### Additional screenshots recommended

- Enemy sheet with immunities and flip button.
- Boss banner with portrait and immunities.
- Scenario menu with monster, incursion and defense.
- Restart dialog with its five groups and default selections.
- Camp Phase screen.

### Recommended diagrams

- Onboarding and setup flow.
- Turn loop.
- Cutscene decision tree (normal, sequential, lettered event).
- Board menu map.
- Color and icon legend.

---

## 21. Glossary

| Term | Definition |
|---|---|
| **Track** | Initiative board with 11 positions |
| **Slot** | Board position |
| **Round** | One complete pass through initiative order |
| **Turn** | Activation of one entity |
| **Initiative** | Order in which heroes, enemies and runes act |
| **Rune** | Color tile drawn from the bag |
| **Bag** | Available tiles |
| **Track** | Runes placed on the initiative board |
| **Stack** | Grouped runes |
| **Node** | Darkness/fog group with an area effect |
| **Companion** | Creature attached to a hero |
| **Pet** | Companion of type pet |
| **Follower** | Ally following a hero |
| **PC** | Commander power value |
| **Cutscene** | Automatic chapter setup |
| **Campaign** | Main box: base, Awakenings or Apocalypse |
| **Expansion** | Additional campaign content |

---

## 22. Closing

You now know the full flow:

1. Configure.
2. Create the game.
3. Prepare the table.
4. Play turns.
5. Manage runes, enemies, heroes and scenario.
6. Save and export.

The best way to learn is a test game with one hero, one enemy and one rune. Once you master that loop, add companions, bosses and cutscenes.

> **Golden rule:** if something does not add up, review the state before restarting. The app keeps a lot of context, and fixing is usually faster than starting over.
