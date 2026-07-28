namespace m_enemies {
    scene.onHitWall(SpriteKind.Enemy, function (sprite, location) {
        if (sprite.isHittingTile(CollisionDirection.Left)) {
            sprite.vx = 15
        }
        if (sprite.isHittingTile(CollisionDirection.Right)) {
            sprite.vx = -15
        }
    })
}