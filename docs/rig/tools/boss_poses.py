"""Preview boss joint rotations at a shared ground point, without game translation."""
from PIL import Image, ImageDraw
from assemble import chars, render, root, S, master


def contact_sheet():
    bosses = sorted((i for i, c in chars.items() if c.get('enemy') == 'big'),
                    key=lambda i: chars[i]['combat']['unlock'])
    # Size the cells from every pose. Wings and long weapons can extend past
    # the nominal canvas in any direction, including above or below the frame.
    frames = []
    left = top = right = bottom = 0
    for row, name in enumerate(bosses):
        rig = chars[name]
        strike = {k: v[2] for k, v in rig['motion'].items()}
        poses = {'Rest': {}, 'Wind-up': rig['prepare'],
                 'Half swing': {k: a / 2 for k, a in strike.items()}, 'Impact': strike}
        for col, (label, angles) in enumerate(poses.items()):
            art, ox, oy = render(name, offset=True, angles=angles)
            art = art.resize((round(art.width / S), round(art.height / S)), Image.Resampling.LANCZOS)
            dx, dy = round(ox / S), round(oy / S)
            left, top = max(left, dx), max(top, dy)
            right, bottom = max(right, art.width - dx), max(bottom, art.height - dy)
            frames.append((row, col, name if not col else label, art, dx, dy))
    width, height = left + right + 8, top + bottom + 8
    sheet = Image.new('RGB', (width * 4, (height + 20) * len(bosses)), '#d5e5e7')
    draw = ImageDraw.Draw(sheet)
    for row, col, label, art, dx, dy in frames:
        x, y = col * width, row * (height + 20)
        draw.rectangle((x, y, x + width, y + 19), fill='#182d40')
        draw.text((x + 8, y + 4), label, fill='white')
        ground = y + 24 + top + master['ground'][1]
        draw.line((x, ground, x + width, ground), fill='#97b6b6')
        sheet.paste(art, (x + 4 + left - dx, y + 24 + top - dy), art)
    return sheet


if __name__ == '__main__':
    contact_sheet().save(root / 'boss-poses.png')
