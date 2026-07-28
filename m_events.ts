namespace events {
    scene.onOverlapTile(SpriteKind.Player, assets.tile`Firefield0`, function (sprite, location) {
        hero.damage(effects.fire, true, location);
    })
    scene.onOverlapTile(SpriteKind.Player, assets.tile`WaterField`, function (sprite, location) {
        hero.damage(effects.bubbles, true, location);
    })
    sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, otherSprite) {
        hero.damage(effects.none, false);
        sprites.destroy(otherSprite, effects.disintegrate, 150);
    })
    sprites.onOverlap(SpriteKind.Enemy, SpriteKind.Projectile, function (sprite, otherSprite) {
        sprites.destroy(sprite)
        sprites.destroy(otherSprite, effects.disintegrate, 150)
        music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
    })
}