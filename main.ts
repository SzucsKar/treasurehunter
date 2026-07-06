namespace SpriteKind {
    export const Finish = SpriteKind.create()
}
// 2. SZINT INDÍTÁSA / ÚJRAINDÍTÁSA
function initialLevel () {
    // Megjelenítjük a karaktert
    Hero.setFlag(SpriteFlag.Invisible, false)
    info.setLife(1)
    Hero.setPosition(72, 54)
    Hero.vy = 0
    Hero.ay = 300
    scene.cameraFollowSprite(Hero)
    controller.moveSprite(Hero, 100, 0)
}
controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    HeroJump()
})
// Földet érés figyelése a Jelenet eseménnyel (Forever helyett)
scene.onHitWall(SpriteKind.Player, function (sprite, location) {
    if (sprite.isHittingTile(CollisionDirection.Bottom)) {
        JumpingNow = 0
    }
})
// 4. TÁRGYAK FELVÉTELE (B GOMB)
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (inHand == 0) {
        if (Hero.tileKindAt(TileDirection.Center, assets.tile`TreeUPW`)) {
            Hero.setImage(assets.image`MarioWtree`)
            tiles.setTileAt(Hero.tilemapLocation(), assets.tile`transparency16`)
            inHand = 1
        } else if (Hero.tileKindAt(TileDirection.Center, assets.tile`TreeDW`)) {
            Hero.setImage(assets.image`MarioWtree`)
            tiles.setTileAt(Hero.tilemapLocation(), assets.tile`BackGrStone`)
            inHand = 1
        } else if (Hero.tileKindAt(TileDirection.Center, assets.tile`TreeDWW`)) {
            Hero.setImage(assets.image`MarioWpearl`)
            tiles.setTileAt(Hero.tilemapLocation(), assets.tile`BackGrStone`)
            inHand = 1
        }
    }
})
// 5. LÁDA ÉS PONTOZÁS LOGIKÁJA
scene.onOverlapTile(SpriteKind.Player, assets.tile`TreasureOP`, function (sprite, location) {
    if (inHand == 1) {
        inHand = 0
        Hero.setImage(assets.image`Mario`)
        info.changeScoreBy(1)
        if (info.score() == goalCountOfTreasure) {
            tiles.setTileAt(location, assets.tile`TreasureCl`)
            music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.UntilDone)
            // Az eltelt idő kiszámítása (másodperc alapú finomítással)
            totalSeconds = Math.round(game.runtime() / 1000)
            game.showLongText("" + totalSeconds + " másodperc alatt", DialogLayout.Bottom)
        }
    }
})
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    HeroJump()
})
// 3. UGRÁS ÉS LÉTRA KEZELÉSE
function HeroJump () {
    // 1. Megkeressük a létrát a 3 zónában (külön változókba a pontos hely miatt)
    ladderCenter = Hero.tileKindAt(TileDirection.Center, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Center, assets.tile`LadderGrass`)
    ladderLeft = Hero.tileKindAt(TileDirection.Left, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Left, assets.tile`LadderGrass`)
    ladderRight = Hero.tileKindAt(TileDirection.Right, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Right, assets.tile`LadderGrass`)
    // 2. Ha bármelyik igaz, akkor létrán vagyunk
    // --- ITT VAN A KERÉSKÉNT KÉRT POZICIONÁLÁS ---
    // Kiszámoljuk, hogy melyik csempe-oszlopban van a létra, és rárakjuk a Hero-t a közepére (8 pixel eltolás)
    // Ha nincs létrán, jön a normál ugrás logikája
    if (ladderCenter || ladderLeft || ladderRight) {
        if (ladderCenter) {
            ladderCol = Math.floor(Hero.x / 16)
        } else if (ladderLeft) {
            ladderCol = Math.floor((Hero.x - 8) / 16)
        } else if (ladderRight) {
            ladderCol = Math.floor((Hero.x + 8) / 16)
        }
        // Középre helyezzük a Hero-t az X tengelyen, így nem akad el a falban!
        Hero.x = ladderCol * 16 + 8
        // Elindítjuk felfelé
        Hero.vy = -80
    } else if (Hero.isHittingTile(CollisionDirection.Bottom)) {
        Hero.vy = -150
        JumpingNow = 1
    } else if (JumpingNow == 0) {
        Hero.vy = -100
        JumpingNow = 1
    }
}
// 6. SZINTEK KÖZÖTTI VÁLTÁS
function NextLevel (num: number) {
    if (num == 1) {
        tiles.setCurrentTilemap(tilemap`level1`)
        goalCountOfTreasure += 3
        initialLevel()
    } else if (num == 2) {
        tiles.setCurrentTilemap(tilemap`level2`)
        goalCountOfTreasure += 4
        initialLevel()
    } else {
        game.setGameOverEffect(true, effects.confetti)
        game.gameOver(true)
    }
}
scene.onOverlapTile(SpriteKind.Player, assets.tile`TreasureCl`, function (sprite, location) {
    currentLevel += 1
    NextLevel(currentLevel)
})
let ladderCol = 0
let ladderRight = false
let ladderLeft = false
let ladderCenter = false
let totalSeconds = 0
let inHand = 0
let JumpingNow = 0
let Hero: Sprite = null
let currentLevel = 0
let goalCountOfTreasure = 0
let onLadder = false
goalCountOfTreasure = 0
currentLevel = 1
scene.setBackgroundColor(9)
info.setScore(0)
// A Hero-t már itt létrehozzuk, hogy a háttérben futó események ne keressék hiába
Hero = sprites.create(assets.image`Mario`, SpriteKind.Player)
// Elrejtjük, amíg a szöveget olvassa a játékos
Hero.setFlag(SpriteFlag.Invisible, true)
game.showLongText("Gyűjtsd össze a három fát!", DialogLayout.Bottom)
NextLevel(1)
