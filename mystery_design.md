# Sterling Manor Mystery - Game Design & Deduction Puzzle

This document outlines the plot, suspects, clues, grammar integrations, and solution for the interactive Past Perfect / Past Perfect Progressive practice game.

## The Crime
* **Victim**: Lord Sterling. Found unconscious and poisoned in his locked study at 9:00 PM, which is when the security alarm was triggered by his safe being forced open. The family's legendary "Sterling Diamond" has been stolen.
* **Poison**: Extract of *Digitalis* (Foxglove), a highly toxic plant grown exclusively in the manor's locked Greenhouse.
* **Time of Murder/Theft**: Between 8:30 PM and 9:00 PM.
* **The Crime Scene (Study) Clues**:
  1. **Steaming Tea**: A half-empty cup of chamomile tea on Lord Sterling's desk is still steaming, meaning it was served shortly before 9:00 PM. The tea contains trace residues of Foxglove poison.
  2. **Muddy Footprints**: Patches of wet mud are visible on the floor leading from the study's open window to the safe.
  3. **Empty Safe**: The heavy steel safe is wide open and empty.
  4. **Warm Typewriter**: The typewriter on the side table is warm to the touch, with a half-written letter inside.
  5. **Ash in Fireplace**: In the library adjacent to the study, the fireplace has floating paper ashes. Someone burned documents just minutes before the alarm.

---

## The Suspects & Their Clues

There are 5 suspects in the manor. Each suspect has two pieces of evidence related to their actions prior to 9:00 PM. One action is a completed result (Past Perfect Simple) and one is an ongoing continuous action (Past Perfect Progressive).

### 1. Alistair Croft (The Butler)
* **Role**: Longtime employee who prepares Lord Sterling's drinks.
* **Location in Game**: Dining Room.
* **Clues given**:
  * *Completed*: I served the master his tea at 8:40 PM.
  * *Continuous*: I was polishing the silver tea set in the dining hall from 7:30 PM until the alarm.
* **Grammar Sentences to Type**:
  * **Sentence 1 (Simple)**: `The butler had served the master his tea.`
  * **Sentence 2 (Progressive)**: `The butler had been polishing the silver tea set.`
* **Deduction Value**: He admits to serving the tea, but he has no key to the Greenhouse and was seen polishing the silver by the cook. He did not put the poison in the tea.

### 2. Chef Pierre Dubois (The Cook)
* **Role**: Head chef of the manor.
* **Location in Game**: Kitchen.
* **Clues given**:
  * *Completed*: I took out the trash bins to the driveway at 8:30 PM.
  * *Continuous*: I was preparing ingredients for breakfast in the kitchen since 8:00 PM.
* **Grammar Sentences to Type**:
  * **Sentence 1 (Simple)**: `The cook had taken out the trash bins.`
  * **Sentence 2 (Progressive)**: `The cook had been preparing ingredients in the kitchen.`
* **Deduction Value**: He was in the kitchen the entire time, verified by the butler who saw him working on the stocks. He has clean shoes (no mud).

### 3. Miss Higgins (The Governess)
* **Role**: Children's tutor.
* **Location in Game**: Library.
* **Clues given**:
  * *Completed*: I put the children to bed in their rooms at 8:15 PM.
  * *Continuous*: I was searching for my misplaced brass key in the corridors.
* **Grammar Sentences to Type**:
  * **Sentence 1 (Simple)**: `The governess had put the children to bed.`
  * **Sentence 2 (Progressive)**: `The governess had been searching for a brass key.`
* **Deduction Value**: Her brass key is the only key to the Greenhouse. It was stolen from her desk earlier in the evening, meaning someone else unlocked the Greenhouse to steal the Foxglove poison.

### 4. Arthur Fletcher (The Gardener)
* **Role**: Estate groundskeeper.
* **Location in Game**: Greenhouse / Gardens.
* **Clues given**:
  * *Completed*: I secured the side greenhouse doors at 8:00 PM.
  * *Continuous*: I was digging in the rosebeds near the east terrace.
* **Grammar Sentences to Type**:
  * **Sentence 1 (Simple)**: `The gardener had secured the greenhouse doors.`
  * **Sentence 2 (Progressive)**: `The gardener had been digging in the rosebeds.`
* **Deduction Value**: He locked the Greenhouse at 8:00 PM, meaning anyone entering after that had to use the stolen brass key. While digging, he heard someone running in the gardens toward the study window around 8:45 PM.

### 5. Lady Beatrice (The Guest)
* **Role**: High-society guest visiting Lord Sterling. She claims to be wealthy, but is secretly bankrupt and desperately needs money.
* **Location in Game**: Drawing Room.
* **Clues given**:
  * *Completed*: I retrieved my diamond necklace from my bedroom vault.
  * *Continuous*: I was drinking champagne in the drawing room with other guests.
* **Grammar Sentences to Type**:
  * **Sentence 1 (Simple)**: `The guest had retrieved her diamond necklace.`
  * **Sentence 2 (Progressive)**: `The guest had been drinking champagne in the drawing room.`
* **Deduction Value**: She claims she never left the drawing room. However, when the detective inspects her, her shoes are covered in fresh mud. The detective discovers that:
  * **Sentence 3 (Progressive)**: `The guest had been running through the muddy grounds.`
  * She stole the brass key from the Governess's desk.
  * She entered the Greenhouse, stole the Foxglove poison, slipped it into the master's teapot before Alistair served it, climbed into the study window (leaving muddy footprints), opened the safe to steal the Sterling Diamond, and burned the lawyer's letter regarding her bankruptcy in the library fireplace.

---

## Deduction & Accusation

To win the game, the player must review their notebook (which contains the 10 typed sentences representing the facts) and answer the deduction questions on the Detective's Blackboard:

1. **Who is the killer?**
   * *Answer*: Lady Beatrice (The Guest)
2. **What was her motive?**
   * *Answer*: She was bankrupt and wanted to steal the Sterling Diamond.
3. **What is the key evidence?**
   * *Answer*: Her mud-splattered shoes (proving she lied about staying in the drawing room and had been running in the mud near the window) and the stolen brass key to the Greenhouse (where the Foxglove poison was kept).

---

## Game Loop & RPG Mechanics

1. **Player Character**: A cute 2D retro detective sprite (retro RPG style).
2. **Environment**: A top-down tilemap grid representing Sterling Manor (Kitchen, Dining Room, Library, Study, Drawing Room, Greenhouse/Garden).
3. **Controls**:
   * Arrow Keys / WASD: Move around the manor.
   * Space / Enter: Interact with suspects, examine clues (desk, safe, typewriter, fireplace, footprints, shoes).
4. **Dialogue & Notebook**:
   * Interacting opens a vintage dialogue box.
   * If they haven't logged the suspect's clues, they are prompted to open their notebook.
   * In the Notebook UI, they type the two required sentences based on the prompts.
   * If they type it correctly (checking verb phrases and key nouns, e.g., `had served` and `had been polishing`), it is saved as "Verified Fact". If they get it wrong, they receive a helpful grammar tip (e.g. *"Remember, Past Perfect Simple is 'had' + V3, and Past Perfect Progressive is 'had been' + V-ing"*).
5. **Winning**: Once all clues are typed and verified, they can click "Deduce" to accuse the killer and submit their deduction reasoning. If correct, a victory screen triggers.
