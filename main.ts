namespace SpriteKind {
    export const Finish = SpriteKind.create()
}
function initialLevel () {
    sprites.destroyAllSpritesOfKind(SpriteKind.Player)
    Hero = sprites.create(img`
        . . . . . . f f f f . . . . . . 
        . . . . f f f 2 2 f f f . . . . 
        . . . f f f 2 2 2 2 f f f . . . 
        . . f f f e e e e e e f f f . . 
        . . f f e 2 2 2 2 2 2 e e f . . 
        . . f e 2 f f f f f f 2 e f . . 
        . . f f f f e e e e f f f f . . 
        . f f e f b f 4 4 f b f e f f . 
        . f e e 4 1 f d d f 1 4 e e f . 
        . . f e e d d d d d d e e f . . 
        . . . f e e 4 4 4 4 e e f . . . 
        . . e 4 f 2 2 2 2 2 2 f 4 e . . 
        . . 4 d f 2 2 2 2 2 2 f d 4 . . 
        . . 4 4 f 4 4 5 5 4 4 f 4 4 . . 
        . . . . . f f f f f f . . . . . 
        . . . . . f f . . f f . . . . . 
        `, SpriteKind.Player)
    Hero.setPosition(72, 54)
    Hero.ay = 300
    scene.cameraFollowSprite(Hero)
    controller.moveSprite(Hero, 100, 0)
}
controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    HeroJump()
})
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    HeroJump()
})
function HeroJump () {
    if (Hero.tileKindAt(TileDirection.Center, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Center, assets.tile`LadderGrass`)) {
        Hero.vy = -80
    } else if (Hero.isHittingTile(CollisionDirection.Bottom)) {
        Hero.vy = -150
        JumpingNow = 1
    } else {
        if (JumpingNow == 0) {
            Hero.vy = -100
            JumpingNow = 1
        }
    }
}
function NextLevel (num: number) {
    if (num == 1) {
        tiles.setCurrentTilemap(tilemap`level1`)
        initialLevel()
    } else if (num == 2) {
        tiles.setCurrentTilemap(tilemap`level2`)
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
let Hero: Sprite = null
let currentLevel = 0
let JumpingNow = 0
scene.setBackgroundColor(9)
JumpingNow = 0
currentLevel = 1
NextLevel(1)
forever(function () {
    if (Hero.isHittingTile(CollisionDirection.Bottom)) {
        JumpingNow = 0
    }
})
