const STYLE=`Style: original hand-painted 2D art for a modern arcade brawler. Confident ink outlines that swell and taper, flat local colour with two crisp shadow shapes and painterly brush texture inside them, strong readable silhouette, athletic heroic proportions (about 7 heads tall), expressive face and hands. Neutral, even studio light: the game adds its own coloured rim light.`;
const HEROES={
plumb:{name:'Plumb',real:'Carla Reyes',role:'Reach and gravity',key:'magenta',hex:'#ff00ff',pal:['#2f6bff','#ff7a2f','#e9d3a6','#37f0d6','#2b1f45'],
 look:`Carla Reyes, about 30, a tall, powerful crane operator with warm brown skin, muscular forearms and a wide, planted stance. Dark violet hair: choppy fringe, one teal streak, and a long thick braid that hangs naturally behind her shoulder, held near the end by a round teal bead. Teal eyes, a smear of orange paint on the cheek, a small teal plumb-bob earring. Cropped cobalt blue work jacket with short sleeves and a popped collar over a white tank top, orange cuffs and full-finger orange work gloves (darker areas on them are shadow, never bare skin), orange belt with a round teal cable winch on the hip, plain loose sand-coloured work trousers with no pockets, chunky navy boots with glowing teal soles.`,
 attitude:'calm, stubborn, half a smile',extra:'Do not draw the cable, the weight or the dragon: the game adds them.'},
oboe:{name:'Oboe',real:'Theo Lind',role:'Speed and fire',key:'pure green',hex:'#00ff00',pal:['#ff4f5e','#18c9bb','#252048','#ff7a22','#fff4e2'],
 look:`Theo Lind, mid 20s, a lean, long-legged street musician with light freckled skin. Swept-up copper hair, round teal-tinted glasses, a small chin beard. Open coral bomber jacket with pushed-up sleeves and dark red cuffs over a black and cream striped T-shirt, a long teal scarf with two trailing tails, slim indigo trousers with a cream side stripe, cream high-top sneakers with coral soles. Four thin ring tattoos circle each forearm and glow like hot embers.`,
 attitude:'loose, rhythmic, cocky grin, always on the balls of his feet',extra:'Keep the four forearm rings visible. Do not draw flames: the game adds them.'},
tack:{name:'Tack',real:'Hugo Brandt',role:'Explosive brawler',key:'magenta',hex:'#ff00ff',pal:['#2f8f5b','#fff0d2','#ff6a1f','#4d3f63','#d64532'],
 look:`Hugo Brandt, about 60, an enormous barrel-chested retired baker with ruddy skin, huge forearms and thick fingers. Big white handlebar moustache, white eyebrows and sideburns, a floppy cream baker's cap with a red band. Forest green work shirt with rolled cream cuffs, a flour-dusted cream apron with one front pocket, a small red neckerchief, plum trousers, heavy brown boots with amber soles. His fists are dark and cracked like hot coals, glowing orange between the cracks, with flour dust and a few sparks around them.`,
 attitude:'gentle giant, patient, amused until provoked',extra:'Both fists glow from within in every frame. Do not draw explosions or smoke: the game adds them.'},
relay:{name:'Relay',real:'Ines Duarte',role:'Speedster',key:'pure blue',hex:'#0000ff',pal:['#ff3f9d','#c6ff3d','#18b9ad','#2b2750','#f6efff'],
 look:`Ines Duarte, early 20s, a wiry city courier and speedster with a sprinter's build with light brown skin. Short platinum bob with hot pink tips under a lime cycling cap with a flipped-up peak, pink eyes, a lime stripe on the cheek. Cropped hot pink windbreaker with a lime chevron, a teal messenger bag on her back with a diagonal strap and two short ribbons, dark indigo leggings with a lime side stripe, white running shoes with lime soles, dark gloves. She fights with a white telescopic baton with a lime band near the tip.`,
 attitude:'impatient, playful, already moving',extra:'Keep the baton the same length in every frame. Do not draw speed lines or a ghost.'}};
const FOES={
trooper:['Trooper','a street enforcer in a charcoal padded suit with bone-white chest, shoulder and knee plates, a rounded bone helmet and a gas mask with two small glowing red lenses'],
shield:['Shield bearer','a very broad riot guard in brown padded armour with hazard-yellow plates, a red-crested helmet and a man-high curved yellow shield with black diagonal stripes'],
medic:['Medic','a slim field medic in a white hooded coverall with magenta straps and trousers, a breathing mask and a glowing green tank on the back'],
handler:['Handler','a tall, thin commander in a long indigo coat with yellow piping, a red tie, red gloves and boots, a silver headset with two antennae and a yellow visor plate'],
boss:['The Surveyor','a colossal site boss in an orange coat with reflective bands, white hard hat, thick brown beard, one yellow shoulder plate, one giant steel excavator fist with a red core, and three folded yellow tripod legs on his back']};
const masterPrompt=h=>{const c=HEROES[h];return `Use the attached image only as a guide to the costume, colours and proportions. Repaint this character as finished key art for an original video game.

Character: ${c.look}
Attitude: ${c.attitude}.

Pose: full body, side-on three-quarter view facing right, in a fighting stance, both feet flat on the same ground line.

${STYLE}

Image: square, the character centred and filling 85% of the height, plain light grey background, no text, no shadow on the ground.`};
const turnPrompt=h=>{const c=HEROES[h];return `Using the attached key art of ${c.name}, make a model sheet of exactly the same character: same face, hair, costume, colours and proportions.

Top row: front, side facing right, and back views, full body, same height, standing on one ground line.
Bottom row: four head close-ups: calm, shouting, hurt, and a victory grin, plus a close-up of both hands.

${STYLE}

Image: wide 16:9, plain light grey background, no text.`};
const animPrompt=(h,a,note)=>{const c=HEROES[h],L=a==='walk'||a==='run',G=L?'4x2':'2x2',N=L?'eight':'four';return `I am attaching two images.
Image 1: key art of ${c.name}. It decides the face, costume, colours and painting style.
Image 2: a ${G} pose guide with ${N} figures. Grey mannequins that show only the pose, size and position. Light grey limbs are nearer the viewer, dark grey limbs are farther away.

Draw the character from image 1 ${N} times, once in each mannequin's pose. This is a new painting of the character, not an edit of image 2: none of the grey mannequin may remain. Read the grid left to right, top to bottom.
Animation: ${note}.

Keep from image 2: the exact ${G} layout, each figure's pose, scale, facing direction and foot position, with one whole figure per cell and empty space around it.
Take everything else from image 1, including the painting style, line work, face and body shape: ${c.look}
${c.extra}

${STYLE} Make cloth and hair follow the motion from frame to frame.${L?' Every frame has a different leg position: copy each one from image 2 exactly, including which leg is in front.':''}

Background: one perfectly flat ${c.key} (${c.hex}) across the whole ${L?'wide 16:9':'square'} image, with no grid lines, shadows, effects or text. Use that colour nowhere on the character.`};
const fixPrompt=`Keep this image exactly as it is and change only the [top left / top right / bottom left / bottom right] figure.
Problem: [the glove is blue and should be orange].
Match the other three figures in face, costume, colours, line weight and size. Keep the pose, the position and the flat background colour unchanged.`;
const foePrompt=k=>`Use the attached image only as a guide to the costume, colours and proportions. Repaint this enemy as finished key art for an original video game.

Character: ${FOES[k][1]}.

Pose: full body, side-on three-quarter view facing right, in a fighting stance.

${STYLE}

Image: square, the character centred and filling 85% of the height, plain light grey background, no text.`;
const bgPrompt=`Paint one layer of a side-scrolling background for an original arcade brawler: a row of five small harbour shopfronts seen straight on, on a rainy night after an earthquake. The buildings lean slightly and have cracks in the brick. Warm shop windows, striped awnings, blank dark sign boards (the game adds the lettering), string lights, pipes and posters without words.

${STYLE.replace(/Neutral.*/,'Lighting: deep teal night with warm orange window light.')}

Image: very wide 21:9, straight-on view with no perspective, the pavement edge perfectly horizontal along the bottom, left and right edges that join up when repeated, flat magenta (#ff00ff) above the rooftops.`;
if(typeof module!=='undefined')module.exports={HEROES,FOES,masterPrompt,turnPrompt,animPrompt,fixPrompt,foePrompt,bgPrompt};
