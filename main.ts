namespace SpriteKind {
    export const Finish = SpriteKind.create()
}
// SZINTEK KÖZÖTTI VÁLTÁS
function NextLevel(num: number) {
    if (num == 1) {
        game.showLongText("Gyűjtd össze a facsemetéket!", DialogLayout.Bottom)
        tiles.setCurrentTilemap(tilemap`level5`)
        goalCountOfTreasure += 10
        xHero = 73
        yHero = 54
        initialLevel(xHero, yHero)
    } else if (num == 2) {
        game.showLongText("Ásványokkal kell táplálni a fákat!", DialogLayout.Bottom)
        tiles.setCurrentTilemap(tilemap`level0`)
        goalCountOfTreasure += 12
        xHero = 73
        yHero = 54
        initialLevel(xHero, yHero)
    } else if (num == 3) {
        tiles.setCurrentTilemap(tilemap`level3`)
        goalCountOfTreasure += 4
        xHero = 73
        yHero = 54
        initialLevel(xHero, yHero)
    } else {
        game.setGameOverEffect(true, effects.confetti)
        game.gameOver(true)
    }
}
// SZINT INDÍTÁSA
function initialLevel (xStartPos:number, yStartPos:number) {
    // Megjelenítjük a karaktert
    Hero.setFlag(SpriteFlag.Invisible, false)
    info.setLife(10)
    Hero.setPosition(xStartPos, yStartPos)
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
    for (let value of tiles.getTilesByType(assets.tile`BackGrkyFlierStart`)) {
        Bug = sprites.create(assets.image`Flier`, SpriteKind.Enemy)
        tiles.placeOnTile(Bug, value)
        Bug.vx = 15
    }
}
controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    HeroJump()
})
// Földetérés figyelése a Jelenet eseménnyel (Forever helyett)
scene.onHitWall(SpriteKind.Player, function (sprite, location) {
    if (sprite.isHittingTile(CollisionDirection.Bottom)) {
        JumpingNow = 0
    }
})
// TÁRGYAK FELVÉTELE VAGY LÖVÉS (B GOMB)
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
// LÁDA ÉS PONTOZÁS LOGIKÁJA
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
            TimeBonus = Math.round(360 / totalSeconds)
            game.showLongText("" + totalSeconds + " másodperc alatt", DialogLayout.Center)
            game.showLongText("" + TimeBonus + " idő bónuszt kaptál", DialogLayout.Bottom)
            info.changeScoreBy(TimeBonus)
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
scene.onOverlapTile(SpriteKind.Player, assets.tile`Firefield0`, function (sprite, location) {
    // Csak akkor sebez, ha vizszintesen 3 px-re belép és nem ugrik fel legalább 3 px magasra.
    if (Hero.x >= location.x - 5 && Hero.x <= location.x + 5 && Hero.y >= location.y - 5) {
        Hero.vy = -120
        // 0.5 másodpercig villog/ég
        Hero.startEffect(effects.ashes, 500)
        info.changeLifeBy(-1)
    }
})
scene.onHitWall(SpriteKind.Enemy, function (sprite, location) {
    if (sprite.isHittingTile(CollisionDirection.Left)) {
        sprite.vx = 15
    }
    if (sprite.isHittingTile(CollisionDirection.Right)) {
        sprite.vx = -15
    }
})
// UGRÁS ÉS LÉTRA KEZELÉSE
function HeroJump () {
    // 1. Megkeressük a létrát a 3 zónában (külön változókba a pontos hely miatt)
    ladderCenter2 = Hero.tileKindAt(TileDirection.Center, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Center, assets.tile`LadderGrass`) || Hero.tileKindAt(TileDirection.Center, assets.tile`LadderTransparent`)
    ladderLeft2 = Hero.tileKindAt(TileDirection.Left, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Left, assets.tile`LadderGrass`) || Hero.tileKindAt(TileDirection.Left, assets.tile`LadderTransparent`)
    ladderRight2 = Hero.tileKindAt(TileDirection.Right, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Right, assets.tile`LadderGrass`) || Hero.tileKindAt(TileDirection.Right, assets.tile`LadderTransparent`)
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
        JumpingNow = 0
    } else if (JumpingNow == 0) {
        Hero.vy = -100
        JumpingNow = 1
    }
}
scene.onOverlapTile(SpriteKind.Player, assets.tile`WaterField`, function (sprite, location) {
    // Csak akkor sebez, ha vizszintesen 3 px-re belép és nem ugrik fel legalább 3 px magasra.
    if (Hero.x >= location.x - 5 && Hero.x <= location.x + 5 && Hero.y >= location.y - 5) {
        Hero.vy = -120
        // 0.5 másodpercig villog/ég
        Hero.startEffect(effects.bubbles, 500)
        info.changeLifeBy(-1)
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
    music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
})
let ladderCol2 = 0
let ladderRight2 = false
let ladderLeft2 = false
let ladderCenter2 = false
let TimeBonus = 0
let totalSeconds = 0
let projectile: Sprite = null
let inHand = 0
let JumpingNow = 0
let Bug: Sprite = null
let Hero: Sprite = null
let xHero = 0
let yHero = 0
let currentLevel = 0
let lastVelocity = 0
let goalCountOfTreasure = 0
let onLadder = false
let tileLeft2 = 0
let tileRight2 = 0
let tileLeft = 0
let tileRight = 0
let tileBottom = 0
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
game.showLongText("A kártevők megtámadták a fákat. Védd meg a növényzetet!", DialogLayout.Center)
NextLevel(1)
forever(function () {
    if (Hero.vx > 0) {
        lastVelocity = 1
    } else if (Hero.vx < 0) {
        lastVelocity = -1
    } else {
    	
    }
})
