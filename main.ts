namespace SpriteKind {
    export const Finish = SpriteKind.create()
}
// 2. SZINT INDÍTÁSA / ÚJRAINDÍTÁSA
function initialLevel () {
    // Megjelenítjük a karaktert
    Hero.setFlag(SpriteFlag.Invisible, false)
    info.setLife(10)
    Hero.setPosition(73, 54)
    Hero.vy = 0
    Hero.ay = 300
    scene.cameraFollowSprite(Hero)
    controller.moveSprite(Hero, 100, 0)
    sprites.destroyAllSpritesOfKind(SpriteKind.Enemy)
    for (let value of tiles.getTilesByType(assets.tile`BackGrStoneBugStart`)) {
        Bug = sprites.create(assets.image`Bug`, SpriteKind.Enemy)
        tiles.placeOnTile(Bug, value)
        Bug.vx = 15
        Bug.ay = 300
    }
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
scene.onOverlapTile(SpriteKind.Player, assets.tile`Firefield`, function (sprite, location) {
    tileLeft = location.x - 8
    tileRight = location.x + 8
    // Csak akkor sebez, ha az X tengelyen beljebb van ÉS épp sérülhet a karakter
    if (Hero.x >= tileLeft + 3 && Hero.x <= tileRight - 3) {
        Hero.vy = -120
        // 0.5 másodpercig villog/ég
        Hero.startEffect(effects.ashes, 500)
        info.changeLifeBy(-1)
    }
})
// 4. TÁRGYAK FELVÉTELE (B GOMB)
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (inHand == 0 && Hero.tileKindAt(TileDirection.Center, assets.tile`TreeUPW`)) {
        Hero.setImage(assets.image`MarioWtree`)
        tiles.setTileAt(Hero.tilemapLocation(), assets.tile`transparency16`)
        inHand = 1
    } else if (inHand == 0 && Hero.tileKindAt(TileDirection.Center, assets.tile`TreeDW`)) {
        Hero.setImage(assets.image`MarioWtree`)
        tiles.setTileAt(Hero.tilemapLocation(), assets.tile`BackGrStone`)
        inHand = 1
    } else if (inHand == 0 && Hero.tileKindAt(TileDirection.Center, assets.tile`TreeDWW`)) {
        Hero.setImage(assets.image`MarioWpearl`)
        tiles.setTileAt(Hero.tilemapLocation(), assets.tile`BackGrStone`)
        inHand = 1
    } else if (inHand == 0) {
        projectile = sprites.createProjectileFromSprite(assets.image`projectile1`, Hero, 0, 0)
        projectile.lifespan = 200
        if (lastVelocity == 1) {
            projectile.vx = 150
        } else {
            projectile.vx = -150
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
            music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
            // Az eltelt idő kiszámítása (másodperc alapú finomítással)
            totalSeconds = Math.round(game.runtime() / 1000)
            game.showLongText("" + totalSeconds + " másodperc alatt", DialogLayout.Bottom)
        }
    }
})
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    HeroJump()
})
sprites.onOverlap(SpriteKind.Enemy, SpriteKind.Projectile, function (sprite, otherSprite) {
    sprites.destroy(otherSprite, effects.ashes, 150)
    sprites.destroy(sprite)
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
})
scene.onHitWall(SpriteKind.Enemy, function (sprite, location) {
    if (sprite.isHittingTile(CollisionDirection.Left)) {
        sprite.vx = 15
    }
    if (sprite.isHittingTile(CollisionDirection.Right)) {
        sprite.vx = -15
    }
})
// 3. UGRÁS ÉS LÉTRA KEZELÉSE
function HeroJump () {
    // 1. Megkeressük a létrát a 3 zónában (külön változókba a pontos hely miatt)
    ladderCenter2 = Hero.tileKindAt(TileDirection.Center, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Center, assets.tile`LadderGrass`)
    ladderLeft2 = Hero.tileKindAt(TileDirection.Left, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Left, assets.tile`LadderGrass`)
    ladderRight2 = Hero.tileKindAt(TileDirection.Right, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Right, assets.tile`LadderGrass`)
    // 2. Ha bármelyik igaz, akkor létrán vagyunk
    // --- ITT VAN A KERÉSKÉNT KÉRT POZICIONÁLÁS ---
    // Kiszámoljuk, hogy melyik csempe-oszlopban van a létra, és rárakjuk a Hero-t a közepére (8 pixel eltolás)
    // Ha nincs létrán, jön a normál ugrás logikája
    if (ladderCenter2 || ladderLeft2 || ladderRight2) {
        if (ladderCenter2) {
            ladderCol2 = Math.floor(Hero.x / 16)
        } else if (ladderLeft2) {
            ladderCol2 = Math.floor((Hero.x - 8) / 16)
        } else if (ladderRight2) {
            ladderCol2 = Math.floor((Hero.x + 8) / 16)
        }
        // Középre helyezzük a Hero-t az X tengelyen, így nem akad el a falban!
        Hero.x = ladderCol2 * 16 + 8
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
scene.onOverlapTile(SpriteKind.Player, assets.tile`WaterField`, function (sprite, location) {
    tileLeft = location.x - 8
    tileRight = location.x + 8
    tileBottom = location.y + 8
    // Csak akkor sebez, ha az X tengelyen beljebb van ÉS épp sérülhet a karakter
    if (Hero.x >= tileLeft + 3 && Hero.x <= tileRight - 3 && Hero.y <= tileBottom - 5) {
        Hero.vy = -120
        // 0.5 másodpercig villog/ég
        Hero.startEffect(effects.ashes, 500)
        info.changeLifeBy(-1)
    }
})
// 6. SZINTEK KÖZÖTTI VÁLTÁS
function NextLevel (num: number) {
    if (num == 1) {
        tiles.setCurrentTilemap(tilemap`level1`)
        goalCountOfTreasure += 12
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
controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
    // 1. Megkeressük a létrát a 3 zónában (középen, balra, jobbra)
    ladderCenter = Hero.tileKindAt(TileDirection.Bottom, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Bottom, assets.tile`LadderGrass`)
    ladderLeft = Hero.tileKindAt(TileDirection.Left, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Left, assets.tile`LadderGrass`)
    ladderRight = Hero.tileKindAt(TileDirection.Right, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Right, assets.tile`LadderGrass`)
    // 2. Ha bármelyik igaz, akkor lefelé mászunk
    // Kiszámoljuk a legközelebbi létra oszlopát az alapján, hogy hol érzékeltük
    if (ladderCenter || ladderLeft || ladderRight) {
        if (ladderCenter) {
            ladderCol = Math.floor(Hero.x / 16)
        } else if (true) {
            ladderCol = Math.floor((Hero.x - 8) / 16)
        } else if (ladderRight) {
            ladderCol = Math.floor((Hero.x + 8) / 16)
        }
        // AUTOMATIKUS KÖZÉPRE IGAZÍTÁS: Ráhelyezzük a Hero-t a létra mértani közepére
        Hero.x = ladderCol * 16 + 8
        // Elindítjuk lefelé (a pozitív sebesség a MakeCode-ban lefelé mozgat)
        Hero.vy = 80
    }
})
scene.onOverlapTile(SpriteKind.Player, assets.tile`TreasureCl`, function (sprite, location) {
    currentLevel += 1
    NextLevel(currentLevel)
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, otherSprite) {
    info.changeLifeBy(-1)
    sprites.destroy(otherSprite, effects.disintegrate, 200)
    Hero.vy = -120
})
let ladderCol = 0
let ladderRight = false
let ladderLeft = false
let ladderCenter = false
let tileBottom = 0
let ladderCol2 = 0
let ladderRight2 = false
let ladderLeft2 = false
let ladderCenter2 = false
let totalSeconds = 0
let projectile: Sprite = null
let inHand = 0
let tileRight = 0
let tileLeft = 0
let JumpingNow = 0
let Bug: Sprite = null
let Hero: Sprite = null
let currentLevel = 0
let lastVelocity = 0
let goalCountOfTreasure = 0
let onLadder = false
let tileLeft2 = 0
let tileRight2 = 0
goalCountOfTreasure = 0
lastVelocity = 1
currentLevel = 1
let mayBeDamaged = true
scene.setBackgroundColor(9)
info.setScore(0)
// A Hero-t már itt létrehozzuk, hogy a háttérben futó események ne keressék hiába
Hero = sprites.create(assets.image`Mario`, SpriteKind.Player)
scene.cameraFollowSprite(Hero)
// Elrejtjük, amíg a szöveget olvassa a játékos
Hero.setFlag(SpriteFlag.Invisible, true)
game.showLongText("Gyűjtsd össze a gyémántokat és a fákat!", DialogLayout.Bottom)
NextLevel(1)
forever(function () {
    if (Hero.vx > 0) {
        lastVelocity = 1
    } else if (Hero.vx < 0) {
        lastVelocity = -1
    } else {
    	
    }
})
