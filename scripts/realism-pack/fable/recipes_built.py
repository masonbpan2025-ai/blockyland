"""Made things: wool, metal, glass, ores, hay, and the blocks whose identity is a drawing (doors, tables, shelves): those
keep the game's own layout, redrawn large as clean shapes, and take a scanned material's grain and relief."""
from lib import *
from recipes_ground import ground, src
from recipes_stone import DYES, dressed

def has(name): return bool(game_file(name))

# ---------------------------------------------------------------- the game's layout with a real material's surface
def guided(name, asset=None, blocks=1.3, detail=.75, depth=.02, hgame=.6, group='built', keep=1., rough=.7, metal=0., iso=True, also=(), grain=.05, wrap=False,
           target=None, cdetail=.5, strength=1.3, soft=26., brushed=0., crisp=False):
    """name's layout as the game draws it (regions redrawn large and smooth), carrying the grain, the colour play and the
    relief of a scanned material. Darker regions lie lower, so frames, panels and gaps are real relief."""
    def fn(N, seed):
        S = PX; col, alpha, Yg = vector_up(name, S, wrap=wrap, soft=soft, crisp=crisp); how = f'the layout of the game\'s {name}.png redrawn at {S} px as smooth regions'
        if asset:
            s = synth(scan(asset, blocks, None, .5), 1, 2, seed, iso=iso); ml = lin(s['col']); Ym = ml @ LUMA; d = Ym / max(float(Ym.mean()), 1e-6)
            chroma = ml / np.maximum(Ym[..., None], 1e-5); chroma = chroma / chroma.reshape(-1, 3).mean(0)  # the material's own colour play, without its mean
            out = lin(col) * (d[..., None] ** detail) * (1 + cdetail * (chroma - 1)); mh = s.get('h', Ym); how += f', with the grain, colour play and height of {asset}'; srcs = src(asset)
        else:
            n = noise(S, 6, seed, octaves=3) * grain + noise(S, 40, seed + 1, octaves=3) * grain
            if brushed:  # brushed metal: fine level scratches
                b = noise((S, S), 3, seed + 5, octaves=2); b = cv2.blur(np.hstack([b[:, -40:], b, b[:, :40]]), (61, 1))[:, 40:-40]; n = n * .5 + b / max(float(b.std()), 1e-6) * brushed
            out = lin(col) * np.exp(n)[..., None]; mh = .5 + .2 * noise(S, 10, seed + 2, octaves=3); srcs = []
            how += ', with a fine procedural grain'
        m = alpha if alpha is not None else None
        tgt = target if target is not None else game_colour(name)
        col = grade(srgb(out), tgt, keep, mask=m)
        g = Yg / max(float(Yg.max()), 1e-6); g = blur(g, 2.5, wrap) ; lo, hi = np.percentile(g, [2, 98]); g = np.clip((g - lo) / max(hi - lo, 1e-4), 0, 1)
        h = hgame * g + (1 - hgame) * np.clip(mh, 0, 1)
        if alpha is not None: h = h * smooth(blur(alpha, 5, wrap), .45, .95)
        return Tex(col, h, depth, alpha=alpha, wrap=wrap, sources=srcs, how=how, rough=rough, metal=metal, strength=strength)
    recipe(name, ctm=0, group=group, also=tuple(a for a in also))(fn); return fn

# ---------------------------------------------------------------- wool
for dye in DYES:
    ground(f'{dye}_wool', 'wool_boucle', 1.0, ctm=2, depth=.012, keep=0., std=.14, flat=.4, group='wool', rough=.95, also=((f'{dye}_carpet',) if has(f'{dye}_carpet') else ()), one_cells=2, even=.25, g64=0)  # a fabric's grain is its weave: nothing wider to bring out

# ---------------------------------------------------------------- metal blocks
METAL = dict(depth=.012, hgame=.8, group='metal', rough=.3, grain=.02, brushed=.05, soft=30., crisp=True)
for name, f0 in (('iron_block', 230 / 255), ('gold_block', 231 / 255), ('netherite_block', .4), ('copper_block', 234 / 255), ('diamond_block', .17), ('emerald_block', .1)):
    guided(name, metal=f0, **METAL)
RECIPES.get('copper_block', {}).update(also=('waxed_copper_block',) if has('waxed_copper_block') else ())
for name, asset in (('lapis_block', 'grey_plaster'), ('redstone_block', 'grey_plaster'), ('coal_block', 'dark_rock'), ('raw_iron_block', 'rock_3'), ('raw_gold_block', 'rock_3'), ('raw_copper_block', 'rock_3'), ('amethyst_block', 'marble_rock_02')):
    guided(name, asset, 1.5, depth=.02, hgame=.6, group='metal', rough=.7, detail=.6, cdetail=.15, soft=8.)
for stage, r in (('exposed_copper', .5), ('weathered_copper', .7), ('oxidized_copper', .8)):
    guided(stage, 'rusty_metal_02', 1.5, depth=.012, hgame=.5, group='metal', rough=r, detail=.6, cdetail=.25, soft=5., also=(f'waxed_{stage}',))
    if has(f'cut_{stage}'): guided(f'cut_{stage}', 'rusty_metal_02', 1.5, depth=.014, hgame=.7, group='metal', rough=r, detail=.6, cdetail=.25, soft=8., also=(f'waxed_cut_{stage}',))
if has('cut_copper'): guided('cut_copper', depth=.014, metal=234 / 255, also=('waxed_cut_copper',), **{k: v for k, v in METAL.items() if k != 'depth'})

# ---------------------------------------------------------------- ores: the pack's own stone with the game's ore spots set in it
def ore(name, base, spot_rough=.35):
    def fn(N, seed):
        S = PX; b = RECIPES[base]; t = b['fn'](1, b['seed'], **b['kw']); G, B = game_rgba(name), game_rgba(base)
        diff = np.abs(lin(G[..., :3]) - lin(B[..., :3])).sum(2); m16 = (diff > .035).astype(f32)
        k = S // G.shape[0]; m = cv2.resize(cv2.copyMakeBorder(m16, 2, 2, 2, 2, cv2.BORDER_WRAP), None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)[2 * k:2 * k + S, 2 * k:2 * k + S]
        m = smooth(m + noise(S, 28, seed, octaves=3) * .16, .4, .6)
        col, _, Yg = vector_up(name, S, wrap=True); facet = noise(S, 16, seed + 3, octaves=2)
        spot = srgb(lin(col) * np.exp(.16 * facet)[..., None]); gm = (m16 > .5)
        if gm.any(): spot = grade(spot, srgb(lin(G[..., :3])[gm].mean(0)), 1., mask=(m > .5).astype(f32)) if (m > .5).any() else spot
        t.col = mix(t.col, spot, m); t.h = np.clip(t.h * (1 - .35 * m) + m * (.55 + .12 * facet), 0, 1)
        t.col = grade(t.col, game_colour(name), 1.); t.rough = t.rough * .8 + spot_rough * .2
        t.how = f'the pack\'s own {base} with ore set where the game\'s {name}.png has it (spots redrawn large, facetted by rule)'; return t
    recipe(name, ctm=0, group='ores')(fn)
for o in ('coal', 'iron', 'copper', 'gold', 'redstone', 'lapis', 'diamond', 'emerald'):
    if has(f'{o}_ore'): ore(f'{o}_ore', 'stone')
    if has(f'deepslate_{o}_ore'): ore(f'deepslate_{o}_ore', 'deepslate')
if has('nether_quartz_ore'): ore('nether_quartz_ore', 'netherrack')
if has('nether_gold_ore'): ore('nether_gold_ore', 'netherrack')

# ---------------------------------------------------------------- glass
def glass(name):
    def fn(N, seed):
        S = PX; col, alpha, Yg = vector_up(name, S); G = game_rgba(name); a = cv2.resize(G[..., 3], (S, S), interpolation=cv2.INTER_CUBIC)
        x, y = grid(S); u, v = x / S, y / S; d = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); frame = smooth(1.05 / 16 - d, -1.5 / S, 1.5 / S)
        streak = np.clip(smooth(a, .2, .7) - frame, 0, 1)  # the game's own glints, kept faint
        dust = np.clip(noise(S, 60, seed, octaves=4) * .5 + .5, 0, 1) * .05
        alpha = np.clip(np.maximum(frame, np.maximum(streak * .55, dust + .05)), 0, 1)
        h = .5 + .5 * frame; col = grade(srgb(lin(col) * np.exp(noise(S, 20, seed + 1, octaves=3) * .04)[..., None]), game_colour(name), 1., mask=(alpha > .5).astype(f32))
        return Tex(col, h, .012, alpha=alpha, wrap=False, sources=[], how=f'a clear pane in the game\'s frame of {name}.png (frame and glints redrawn large; the pane almost clear, with a little dust)', rough=.08)
    recipe(name, ctm=0, group='glass')(fn)
glass('glass')
for dye in DYES:
    if has(f'{dye}_stained_glass'): glass(f'{dye}_stained_glass')
if has('tinted_glass'): glass('tinted_glass')

# ---------------------------------------------------------------- straw, wood things, tools
WOODISH = dict(asset='rough_wood', blocks=1.2, detail=.7, depth=.022, hgame=.65, group='built', rough=.75, cdetail=.35, crisp=True)
for name in ('oak_door_bottom', 'oak_door_top', 'jungle_door_bottom', 'jungle_door_top', 'spruce_door_bottom', 'spruce_door_top', 'birch_door_bottom', 'birch_door_top',
             'acacia_door_bottom', 'acacia_door_top', 'dark_oak_door_bottom', 'dark_oak_door_top', 'mangrove_door_bottom', 'mangrove_door_top', 'cherry_door_bottom', 'cherry_door_top',
             'oak_trapdoor', 'spruce_trapdoor', 'birch_trapdoor', 'jungle_trapdoor', 'acacia_trapdoor', 'dark_oak_trapdoor', 'mangrove_trapdoor', 'cherry_trapdoor',
             'ladder', 'bookshelf', 'chiseled_bookshelf_empty', 'crafting_table_side', 'crafting_table_top', 'crafting_table_front', 'barrel_side', 'barrel_top', 'barrel_bottom',
             'composter_side', 'composter_top', 'composter_bottom', 'note_block', 'jukebox_side', 'jukebox_top', 'loom_side', 'loom_top', 'loom_front', 'loom_bottom',
             'cartography_table_side1', 'cartography_table_side2', 'cartography_table_side3', 'cartography_table_top', 'fletching_table_side', 'fletching_table_top', 'fletching_table_front',
             'smithing_table_side', 'smithing_table_top', 'smithing_table_front', 'smithing_table_bottom', 'lectern_base', 'lectern_front', 'lectern_sides', 'lectern_top',
             'beehive_side', 'beehive_front', 'beehive_end', 'bee_nest_side', 'bee_nest_front', 'bee_nest_top', 'bee_nest_bottom', 'scaffolding_side', 'scaffolding_top', 'scaffolding_bottom',
             'mangrove_roots_side', 'mangrove_roots_top', 'bamboo_block', 'bamboo_block_top', 'bamboo_mosaic', 'target_side', 'target_top'):
    guided(name, **WOODISH)
STONEISH = dict(asset='rock_face_03', blocks=2.2, detail=.7, depth=.022, hgame=.65, group='built', rough=.8, cdetail=.2, crisp=True)
for name in ('furnace_front', 'furnace_side', 'furnace_top', 'furnace_front_on', 'blast_furnace_front', 'blast_furnace_side', 'blast_furnace_top', 'smoker_front', 'smoker_side', 'smoker_top', 'smoker_bottom',
             'dispenser_front', 'dropper_front', 'observer_front', 'observer_side', 'observer_top', 'observer_back', 'piston_side', 'piston_top', 'piston_bottom', 'piston_top_sticky',
             'stonecutter_side', 'stonecutter_top', 'stonecutter_bottom', 'grindstone_side', 'grindstone_round', 'grindstone_pivot', 'lodestone_side', 'lodestone_top',
             'chiseled_tuff', 'chiseled_tuff_top', 'chiseled_tuff_bricks', 'chiseled_tuff_bricks_top', 'chiseled_polished_blackstone', 'gilded_blackstone', 'cracked_polished_blackstone_bricks',
             'chiseled_nether_bricks', 'cracked_nether_bricks', 'red_nether_bricks', 'basalt_side', 'basalt_top', 'polished_basalt_side', 'polished_basalt_top', 'blackstone_top',
             'purpur_block', 'purpur_pillar', 'purpur_pillar_top', 'prismarine', 'dark_prismarine', 'reinforced_deepslate_side', 'reinforced_deepslate_top', 'reinforced_deepslate_bottom',
             'crying_obsidian', 'magma', 'glowstone', 'sea_lantern', 'bone_block_side', 'bone_block_top', 'honeycomb_block', 'sponge', 'wet_sponge', 'tnt_side', 'tnt_top', 'tnt_bottom',
             'mycelium_top', 'mycelium_side', 'soul_soil', 'warped_nylium', 'crimson_nylium', 'nether_wart_block', 'warped_wart_block', 'shroomlight', 'end_portal_frame_side', 'end_portal_frame_top',
             'resin_block', 'resin_bricks', 'chiseled_resin_bricks', 'sculk', 'melon_side', 'melon_top', 'pumpkin_side', 'pumpkin_top', 'carved_pumpkin', 'jack_o_lantern',
             'mushroom_stem', 'mushroom_block_inside', 'brown_mushroom_block', 'red_mushroom_block', 'dried_kelp_side', 'dried_kelp_top', 'dried_kelp_bottom', 'slime_block', 'honey_block_side',
             'budding_amethyst', 'ancient_debris_side', 'ancient_debris_top', 'respawn_anchor_side0', 'respawn_anchor_top_off', 'respawn_anchor_bottom', 'spawner', 'enchanting_table_side',
             'enchanting_table_top', 'enchanting_table_bottom', 'cinnabar_bricks', 'sulfur_bricks'):
    guided(name, **STONEISH)
IRON = dict(depth=.016, hgame=.8, group='built', rough=.4, metal=230 / 255, grain=.03, brushed=.04, crisp=True)
for name in ('iron_bars', 'iron_door_bottom', 'iron_door_top', 'iron_trapdoor', 'cauldron_side', 'cauldron_top', 'cauldron_inner', 'cauldron_bottom', 'hopper_outside', 'hopper_top', 'hopper_inside', 'anvil', 'anvil_top',
             'chain', 'heavy_core', 'rail', 'powered_rail', 'detector_rail', 'activator_rail', 'copper_grate', 'copper_bulb', 'chiseled_copper', 'copper_door_bottom', 'copper_door_top', 'copper_trapdoor'):
    guided(name, **IRON)

# hay: scanned straw, the game's two bindings laid over it
def hay(name, upright):
    def fn(N, seed):
        S = PX; m = scan('ThatchedRoof001A', 1.6, None, .5); s = synth(m, 1, 3, seed, .6, iso=False); Yv = luma(s['col']); gx, gy = gradient(Yv)
        col, hh = s['col'], s['h']
        if (np.abs(gx).mean() > np.abs(gy).mean()) != upright: s2 = synth({'col': np.ascontiguousarray(np.rot90(m['col'])), 'h': np.ascontiguousarray(np.rot90(m['h']))}, 1, 3, seed, .6, iso=False); col, hh = s2['col'], s2['h']
        G = game_rgba(name); Gl = lin(G[..., :3]); red = (Gl[..., 0] > 1.6 * Gl[..., 1]) & (Gl[..., 0] > .12)
        straw_c = srgb(Gl[~red].mean(0)) if (~red).any() else game_colour(name); col = grade(flatten(col, .3 * PX), straw_c, .6, std=.3); h = np.clip(flatten(hh, PX), 0, 1)
        if red.any():
            k = S // G.shape[0]; mk = smooth(cv2.resize(red.astype(f32), (S, S), interpolation=cv2.INTER_CUBIC), .4, .6); cord = .5 + .5 * np.sin(grid(S)[1 if upright else 0] / 5.)
            rc = srgb(Gl[red].mean(0) * (.8 + .3 * cord)[..., None]); col = mix(col, rc, mk); h = np.clip(np.maximum(h * (1 - .3 * mk), mk * (.8 + .2 * cord)), 0, 1)
        return Tex(grade(col, game_colour(name), 1.), h, .03, sources=src('ThatchedRoof001A'), rough=.9, how=f'scanned straw (ThatchedRoof001A) graded to the game\'s hay; the bindings where {name}.png has them, as cord in relief')
    recipe(name, ctm=0, group='built', also=(('hay_block',) if name == 'hay_block_side' and has('hay_block') else ()))(fn)
hay('hay_block_side', True); hay('hay_block_top', False)

# ---------------------------------------------------------------- plaster-like and other plain blocks
for name, asset, blocks in (('white_stucco', 'white_stucco', 1.6), ('bone_meal_block', 'white_stucco', 1.6)):
    if has(name): dressed(name, asset, blocks, ctm=2, keep=.2, std=.05, depth=.01, group='built')
