namespace hero {
    export function damage(effect: effects.ParticleEffect, lightTouch: boolean, location?: tiles.Location):void {
        if (lightTouch){
            if ( // könnyebb sérülés, csak akkor sebződik, ha vizszintesen 3 px-re belép és nem ugrik fel legalább 3 px magasra
                Hero.x >= location.x - 5 && Hero.x <= location.x + 5 && Hero.y >= location.y - 5) {
                Hero.vy = -120;
                Hero.startEffect(effect, 500);
                info.changeLifeBy(-1);
            }
        } else { // durva sérülés
                Hero.vy = -120;
                Hero.startEffect(effect, 500);
                info.changeLifeBy(-1);
                music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground);
        }
    }
    controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
        HeroJump()
    })
    controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
        HeroJump()
    })
    function HeroJump():void {
        ladderCenter2 = Hero.tileKindAt(TileDirection.Center, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Center, assets.tile`LadderGrass`) || Hero.tileKindAt(TileDirection.Center, assets.tile`LadderTransparent`)
        ladderLeft2 = Hero.tileKindAt(TileDirection.Left, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Left, assets.tile`LadderGrass`) || Hero.tileKindAt(TileDirection.Left, assets.tile`LadderTransparent`)
        ladderRight2 = Hero.tileKindAt(TileDirection.Right, assets.tile`Ladder`) || Hero.tileKindAt(TileDirection.Right, assets.tile`LadderGrass`) || Hero.tileKindAt(TileDirection.Right, assets.tile`LadderTransparent`)
        // Ha bármelyik igaz, akkor létrán vagyunk és kiszámoljuk, hogy melyik csempe-oszlopban van a létra, és rárakjuk a Hero-t a közepére (8 pixel eltolás)
        // Ha talajon áll, akkor nagy ugrás.
        // Ha ugrásből levegőben van, akkor kicsi ugrás
        if (ladderCenter2 || ladderLeft2 || ladderRight2) {
            if (ladderCenter2) {
                ladderCol2 = Math.floor(Hero.x / 16)
            } else if (ladderLeft2) {
                ladderCol2 = Math.floor((Hero.x - 8) / 16)
            } else if (ladderRight2) {
                ladderCol2 = Math.floor((Hero.x + 8) / 16)
            }
            Hero.x = ladderCol2 * 16 + 8
            Hero.vy = -80
        } else if (Hero.isHittingTile(CollisionDirection.Bottom)) {
            Hero.vy = -150
            JumpingNow = 0
        } else if (JumpingNow == 0) {
            Hero.vy = -100
            JumpingNow = 1
        }
    }
    // Az ugrásból talajra érkezés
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
}