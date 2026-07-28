
namespace SpriteKind {
    export const Finish = SpriteKind.create()
}

let projectile: Sprite = null
let Bug: Sprite = null
let Hero: Sprite = null
let currentLevel = 1
let goalCountOfTreasure = 0 // a pályaszintek befejezéséhez összegyűjtendő elemek száma
let yHero = 0 //Hero pályaszint kező helyzete
let xHero = 0 //Hero pályaszint kező helyzete
let totalSeconds = 0
let TimeBonus = 0

enum direction {Right,Left}
let lastVelocity = direction.Right
let inHand = false
let JumpingNow = false

let ladderCol2 = 0 //a Hero helyzete a tile(létra)-n belül
let ladderRight2 = false //a Hero helyzete a tile(létra)-n belül
let ladderLeft2 = false //a Hero helyzete a tile(létra)-n belül
let ladderCenter2 = false //a Hero helyzete a tile(létra)-n belül

scene.setBackgroundColor(9)
info.setScore(0)

// A Hero-t már itt létrehozzuk, hogy a háttérben futó események ne keressék hiába
Hero = sprites.create(assets.image`Mario`, SpriteKind.Player);
Hero.setFlag(SpriteFlag.Invisible, true);

// Intro rész itt következik majd
game.showLongText("A kártevők megtámadták a fákat. Védd meg a növényzetet!", DialogLayout.Center);

// Indul az első pálya
m_levels.NextLevel(1)

forever(function (){
    if (Hero.vx > 0) {
        lastVelocity = direction.Right;
    } else if (Hero.vx < 0) {
        lastVelocity = direction.Left;
    }
})
