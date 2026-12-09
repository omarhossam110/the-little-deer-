export type Chapter = {
  n: string
  title: string
  epigraph: string
  before: string[]
  hint: string
  after: string[]
}

// *word* = italic · "##Word" = the big golden name
export const CHAPTERS: Chapter[] = [
  {
    n: 'One',
    title: 'The Quiet Forest',
    epigraph: 'Every story begins in the quiet.',
    before: [
      'Deep in a forest older than any map, where the trees grew so tall they seemed to hold up the sky, there lived a young deer.',
      'She had no one to call her by name, only the wind, which whistled softly through the leaves, and the moss, which hushed beneath her steps.',
      'Every evening, the forest grew dark before she was ready for it. And every evening she felt it: a small, quiet ache, like a lantern waiting to be lit. Something was missing. She did not know what.',
      'One night, she found a row of old lanterns hanging between the branches, cold and still. *Perhaps,* she thought, *someone is meant to wake them.*',
    ],
    hint: 'Touch the lanterns to wake them',
    after: [
      'One by one they woke, warm and golden, and the whole forest breathed a little easier. Somewhere above the treetops, the sky took notice.',
    ],
  },
  {
    n: 'Two',
    title: 'The First Star',
    epigraph: 'Light is only a path for those brave enough to follow it.',
    before: [
      'When the last lantern flickered awake, the sky answered.',
      'High above the tallest tree, a single star trembled, loosened itself from the dark, and fell. It did not crash. It drifted down slowly, like a feather made of light, and as it passed over the forest it left behind a thin glowing trail that wound between the trees and vanished into the distance.',
      'The little deer held her breath. In all her days, the forest had never offered her a path before. *Follow me,* the trail seemed to say, though it made no sound at all.',
    ],
    hint: 'Follow the glowing trail with your finger',
    after: ['So she took one careful step, then another, and began to follow.'],
  },
  {
    n: 'Three',
    title: 'The River of Whispers',
    epigraph: 'Rivers remember what the world forgets.',
    before: [
      'The trail led her to a river that did not sound like other rivers.',
      'Its water was silver and slow, and when she bent to drink, she heard voices inside it, soft as breath.',
    ],
    hint: 'Touch the ripples and listen',
    after: [
      'The deer lifted her head. “Is it mine?” she asked.',
      'The river only smiled in silver ripples. *Keep going,* it breathed.',
    ],
  },
  {
    n: 'Four',
    title: 'The Name',
    epigraph: 'Some names wait a lifetime to be spoken.',
    before: [
      'On the far side of the river, the trail ended in a clearing where the stars seemed close enough to touch.',
      'Above her, four glowing letters drifted loose and scattered like fireflies, waiting. The little deer looked at them, and something stirred inside her, an old and gentle recognition, like hearing a song she had always known.',
    ],
    hint: 'Drag each letter into its place',
    after: [
      'One by one, she gathered them, and when the last letter settled into place, the whole clearing shone.',
      '##Toty',
      'That was her name. It had been waiting for her all along, patient as the stars, tender as a promise.',
      'And in that moment, the quiet ache inside her softened. She was no longer a nameless deer in a silent forest. She was Toty, and she was *loved.*',
    ],
  },
  {
    n: 'Five',
    title: 'The Stars Align',
    epigraph: 'The sky is never silent. It only waits to be answered.',
    before: [
      'Now that she had her name, the sky seemed to know her.',
      'Stars appeared by the dozens, then by the hundreds, scattered across the dark like unfinished sentences. Toty lifted her gaze and felt, for the first time, that they were not distant. They were waiting for her.',
      '*Connect us,* they whispered, *and we will show you the way.*',
    ],
    hint: 'Connect the stars, one by one',
    after: [
      'She stepped forward and began to draw light between them, one star to the next, until the scattered points became a shining road that curved across the heavens and descended into the deepest part of the forest, toward a tree so great that its roots held the whole night in their arms.',
    ],
  },
  {
    n: 'Six',
    title: 'The Hidden Chamber',
    epigraph: 'What was meant for you will always find you.',
    before: [
      'At the foot of the great tree, the roots parted like curtains.',
      'Beneath them lay a hidden chamber, warm and golden, lit by stars that had come down just to keep it. In the middle of the room, on a bed of soft moss, rested a small chest, patient and quiet, as though it had been waiting for her longer than she had been waiting for it.',
      'Toty stepped closer. Her heart, which had once ached with emptiness, was full. She did not need to be told what to do.',
    ],
    hint: 'Touch the chest to open it',
    after: [
      'She lifted the lid. Inside, resting in a glow of gold, lay a delicate necklace shaped like a little deer, crowned with starlight, its heart a drop of moonlight.',
      '*It is you,* whispered the forest. *It was always you.*',
    ],
  },
]

export const WHISPERS = [
  'Long ago, there was a deer who carried a name as bright as a star.',
  'A name given with love, and kept safe for the one who would one day be ready to hear it.',
  'Names are never found by hurrying. They are found by those who keep walking toward the light.',
]
