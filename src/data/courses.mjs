/*
  One entry per course, in the order they appear everywhere on the site.

  Each entry holds the words for its landing page and its four
  course-and-goal suggestions. "figure" names a drawing in src/figures.mjs.

  Suggestions are [focus, detail, one thing to bring].
*/

import { site } from './site.mjs';

export const courses = [
  {
    id: 'pre-algebra',
    name: 'Pre-Algebra',
    group: 'math',
    topics: 'Fractions, ratios, signed numbers',
    description:
      'One-on-one online Pre-Algebra tutoring with Saud for fractions, ratios and signed numbers. $75 for 60 minutes. See a worked example and book through Square.',
    opening:
      'In Pre-Algebra, numbers stop behaving the way they used to. Adding can make a total smaller, and dividing can make it bigger. I help your child see why, so the rules have something to hold on to.',
    figure: 'cups',
    example: {
      title: 'Why can dividing by a fraction give a bigger number?',
      problem: 'One batch of rice uses ¾ of a cup. How many batches can you make from 3 cups?',
      caption:
        'Three cups, each cut into four quarters. Every group of three quarters makes one batch: A, B, C and D.',
      steps: [
        ['Say what the division is asking.', '3 ÷ ¾ means “how many three-quarter cups fit into 3 cups?”', '3 ÷ ¾ = ?'],
        ['Cut every cup into quarters.', 'Each cup has 4 quarters, so 3 cups have 12.', '3 × 4 = 12 quarters'],
        ['Group the quarters in threes.', 'One batch uses 3 quarters. Twelve quarters make 4 groups, so there are 4 batches.', '12 ÷ 3 = 4'],
        ['Now look at the shortcut.', '“Flip and multiply” does the same two moves. Multiplying by 4 cuts the cups, and dividing by 3 makes the groups.', '3 × 4/3 = 4'],
      ],
      why: 'The answer is bigger than 3 because each batch is smaller than a whole cup. The same is true whenever a positive number is divided by a positive fraction less than 1. Divide by a fraction greater than 1, such as 3/2, and the answer is smaller.',
      tryIt: 'How many ⅔-cup servings are in 4 cups?',
      answer: 'Four cups hold 12 thirds. Each serving uses 2 of them, so there are 6 servings.',
    },
    topicNotes: [
      ['Fractions', 'Adding, dividing and comparing them with a picture first, then the rule that matches the picture.'],
      ['Ratios', 'Keeping two amounts in step in recipes, maps, unit rates and percents.'],
      ['Signed numbers', 'Using a number line to decide which way to move before calculating.'],
      ['First equations', 'Undoing one operation at a time and checking the answer in the original line.'],
    ],
    bringTip: {
      item: 'Two problems from the same page',
      detail: 'One your child got right and one that went wrong. Comparing the two often shows which idea is shaky.',
    },
    goals: {
      understand: ['See why dividing a positive number by a fraction between 0 and 1 gives a bigger result', 'We would draw one division problem, count the pieces, and match the picture to the rule. Then we would try a fraction greater than 1 and see the result shrink.', 'One fraction problem that felt confusing, with any work already on the page'],
      homework: ['Talk through one signed-number problem, then set up the next', 'We would use a number line to check the direction of each move before calculating.', 'The current assignment, with the first tricky problem marked'],
      test: ['Sort mixed problems by type before solving any of them', 'Fractions, ratios and signed numbers each need a different first move, so we would practice choosing it.', 'The study guide or list of topics the test covers'],
      confidence: ['Start from a ratio your child can explain, then change one number at a time', 'Each new version stays close to the last one, so there is always something familiar to stand on.', 'One ratio problem your child solved and can talk me through'],
    },
    faq: [
      ['My child is fine until fractions show up. Where would you start?', 'With one fraction problem and a drawing. I would ask your child to show me how big the fraction is before doing anything with it. That usually tells us whether the size of the number or the steps of the rule need the attention.'],
      ['Can we go back to something the class finished weeks ago?', 'Yes. Pre-Algebra builds on itself, so an older topic is often the real reason a newer one feels hard. Bring the current work too, and we can connect them.'],
      ['Should my child use a calculator?', 'Follow whatever the class allows. I may ask for an estimate first, because knowing roughly what the answer should be makes a wrong button easy to spot.'],
    ],
  },
  {
    id: 'algebra-1',
    name: 'Algebra I',
    group: 'math',
    topics: 'Linear equations, slope, systems',
    description:
      'Online Algebra I tutoring with Saud, one-on-one, for linear equations, slope and systems. $75 for 60 minutes. Follow a worked example and see open times.',
    opening:
      'A student can follow every line the teacher writes and still not know which move to make first. In Algebra I, I work on that choice: what the equation is saying, and what each step is for.',
    figure: 'lines',
    example: {
      title: 'When do two plans cost the same?',
      problem: 'Climbing gym A charges $10 to join and $5 a visit. Gym B charges $25 to join and $2 a visit. After how many visits is the total the same?',
      caption: 'Total cost against number of visits. Gym A starts lower and climbs faster. The lines cross at 5 visits and $35.',
      steps: [
        ['Turn each plan into an equation.', 'The joining fee is where the cost starts. The price per visit is how fast it grows.', 'A: y = 5x + 10\nB: y = 2x + 25'],
        ['Set them equal.', 'We want the same total, so the two expressions have to match.', '5x + 10 = 2x + 25'],
        ['Gather the visits on one side.', 'Take 2x from both sides, then take 10 from both sides.', '3x = 15'],
        ['Divide, then check both plans.', 'At 5 visits, both plans cost $35, so the answer holds up.', 'x = 5\nA: 5 × 5 + 10 = 35\nB: 2 × 5 + 25 = 35'],
      ],
      why: 'The answer is a place on the graph as well as a number. If the two totals did not match, we would know to look back.',
      tryIt: 'Gym C charges $6 to join and $4 a visit. Gym D charges $18 to join and $1 a visit. When do they match?',
      answer: '4x + 6 = x + 18, so 3x = 12 and x = 4 visits. Both cost $22.',
    },
    topicNotes: [
      ['Linear equations', 'Naming the reason for each move, so the steps are more than a pattern to copy.'],
      ['Slope', 'Reading it in a graph, a table, an equation and a sentence.'],
      ['Systems', 'Choosing between graphing, substitution and elimination, and knowing why.'],
      ['Word problems', 'Finding the starting amount and the rate before writing any algebra.'],
    ],
    bringTip: {
      item: 'A problem your child started and stopped',
      detail: 'Leave the unfinished work on the page. The last line written is a good place for us to begin.',
    },
    goals: {
      understand: ['Connect the slope on a graph to m in y = mx + b', 'We would plot one line and measure its rise over its run. With the equation in the form y = mx + b, the slope is m, the coefficient of x.', 'A graphing problem or a page of class notes on slope'],
      homework: ['Solve one linear equation slowly, naming the reason for every move', 'Then your child would lead the next problem while I listen for the step that needs work.', 'The assignment, with the first problem that caused trouble marked'],
      test: ['Compare two ways to solve the same system', 'We would use substitution, then elimination, and talk about which was less work and why.', 'A recent review sheet'],
      confidence: ['Learn to check an answer by putting it back into the equation', 'Being able to test your own work means you don’t have to wait for someone else to say it’s right.', 'A finished homework page your child isn’t sure about'],
    },
    faq: [
      ['My child understands it in class but gets stuck at home. What would you do?', 'I would ask your child to start a problem while I watch, without me going first. Following an example and choosing the first step are separate skills, and we can practice the second one directly.'],
      ['What if my child’s teacher uses a different method?', 'Bring the class notes. I would work with the method your child is expected to use, and show another route only if it makes the first one clearer.'],
      ['Can you help with word problems?', 'Yes. I would have your child name what is changing, what stays fixed and what the question wants, all in words. The equation comes after that.'],
    ],
  },
  {
    id: 'geometry',
    name: 'Geometry',
    group: 'math',
    topics: 'Proofs, similar triangles, area',
    description:
      'Online Geometry tutoring with Saud, one-on-one, for proofs, similar triangles and area. $75 for 60 minutes. See how one triangle problem is worked through.',
    opening:
      'Geometry asks for reasons as well as answers. Your child may see that two triangles match and still freeze at the words “prove it.” I help turn what they can see into statements they can defend.',
    figure: 'triangles',
    example: {
      title: 'Which sides actually match?',
      problem: 'In triangle ABC, segment DE is parallel to BC. AD is 4, DB is 2 and BC is 9. How long is DE?',
      caption: 'Triangle ADE sits inside triangle ABC and shares angle A. The drawing is to scale.',
      steps: [
        ['Show that the triangles are similar.', 'DE is parallel to BC, so the angles at D and B are equal. Both triangles also share angle A. Two matching pairs are enough.', '△ADE ~ △ABC'],
        ['Find the full side.', 'This is the easy one to miss. AD matches the whole side AB. The leftover piece, DB, is not a side of either triangle.', 'AB = 4 + 2 = 6'],
        ['Write the ratio, small over large.', 'Keep the same order on both sides of the equation.', 'DE/BC = AD/AB = 4/6'],
        ['Solve, then look at the picture.', 'DE should be shorter than BC, and it is.', 'DE = 9 × 4/6 = 6'],
      ],
      why: 'Using 4/2 instead of 4/6 would make DE equal 18, twice as long as BC. The drawing tells us that can’t be right.',
      tryIt: 'In the same figure, AE is 5. How long is AC?',
      answer: 'AE/AC = 4/6, so 5/AC = 2/3 and AC = 7.5.',
    },
    topicNotes: [
      ['Proofs', 'Moving from the given to the conclusion one supported statement at a time.'],
      ['Similar triangles', 'Matching angles first, so the sides line up in the right order.'],
      ['Area', 'Cutting an unfamiliar shape into pieces your child already knows.'],
      ['Angles and parallel lines', 'Marking the figure until the equal angles are easy to see.'],
    ],
    bringTip: {
      item: 'The figure, with your child’s markings',
      detail: 'Tick marks, labels and arrows show what they noticed. If the page is blank, we can mark it together.',
    },
    goals: {
      understand: ['Use a sketch to see what makes two triangles similar', 'We would change the size, keep the angles, and watch which relationships stay the same.', 'The diagram or definition that didn’t make sense'],
      homework: ['Mark everything the problem gives you before writing a line', 'A marked figure often shows which theorem to use, so we would start there on the first problem.', 'The assignment, including its diagrams'],
      test: ['Take one proof apart and rebuild it from the given', 'We would put the statements back in order and say what each one makes possible next.', 'The list of theorems the test covers'],
      confidence: ['Explain one area problem aloud, from the shape to the formula', 'Saying where each part of the formula comes from makes it easier to rebuild when it slips.', 'An area problem your child solved and can walk through'],
    },
    faq: [
      ['My child has never understood proofs. Can we start from the beginning?', 'Yes. I would begin with a short argument in everyday words, then write the same argument in two columns. The format is easier to learn once the reasoning is already there.'],
      ['Does my child need to memorize every theorem?', 'Your child’s class decides what has to be known by heart. I would work on when each theorem applies and what it needs, because that is what makes a list of them usable.'],
      ['How do online sessions work, and how do we share diagrams?', `We meet on ${site.platform} and draw on a shared online whiteboard, so we can both mark up the same figure. The student can also share their screen, or you can email me a photo of the diagram beforehand. Naming the points and sides out loud is useful practice for writing proofs too.`],
    ],
    /* The last answer above replaces the general one about online sessions. */
    coversOnline: true,
  },
  {
    id: 'algebra-2',
    name: 'Algebra II',
    group: 'math',
    topics: 'Quadratics, polynomials, exponential models',
    description:
      'Online Algebra II tutoring with Saud, one-on-one, for quadratics, polynomials and exponential models. $75 for 60 minutes. See a quadratic explained step by step.',
    opening:
      'Algebra II introduces new kinds of functions quickly, and the same equation can often be factored, graphed or put through a formula. I help your child decide which tool fits, and what the answer means once they have it.',
    figure: 'ball',
    example: {
      title: 'Why throw away one of the answers?',
      problem: 'A ball’s height in feet after t seconds is h = −16t² + 32t + 48. When does it hit the ground?',
      caption: 'Height against time. The ball starts at 48 feet, peaks at 64 feet after 1 second and lands at 3 seconds. The dashed part is before the throw.',
      steps: [
        ['Translate “hits the ground.”', 'On the ground, the height is zero. That gives us an equation to solve.', '0 = −16t² + 32t + 48'],
        ['Take out the common factor.', 'Every term divides by −16, and the numbers left are much friendlier.', '0 = −16(t² − 2t − 3)'],
        ['Factor what’s left.', 'We need two numbers that multiply to −3 and add to −2. They are −3 and 1.', '0 = −16(t − 3)(t + 1)'],
        ['Read both answers against the story.', 'The equation gives t = 3 and t = −1. The clock starts at zero, so −1 doesn’t describe this throw.', 't = 3 seconds'],
      ],
      why: 'Both numbers solve the equation, and only one answers the question. The graph shows where each one lives.',
      tryIt: 'After the throw, when is the ball back at its starting height of 48 feet?',
      answer: 'Set h = 48 to get −16t² + 32t = 0, or −16t(t − 2) = 0. That gives t = 0 and t = 2. At t = 0 the ball is just being thrown, so it returns to 48 feet at t = 2 seconds.',
    },
    topicNotes: [
      ['Quadratics', 'Linking factors, zeros and the vertex to one picture of the parabola.'],
      ['Polynomials', 'Dividing, factoring and predicting what the ends of a graph will do.'],
      ['Exponential models', 'Telling growth from decay and saying what each number stands for.'],
      ['Choosing a method', 'Looking at the form of an equation before starting the algebra.'],
    ],
    bringTip: {
      item: 'A recent quiz or graded assignment',
      detail: 'It helps us separate a method your child hasn’t learned from an arithmetic slip along the way.',
    },
    goals: {
      understand: ['See what the factors of a quadratic say about its graph', 'We would factor one and mark its real zeros. When a quadratic has real zeros, the vertex has the x-value halfway between them. When it has none, we would find the vertex another way.', 'A quadratic your child has factored or graphed in class'],
      homework: ['Choose a method for one polynomial problem before starting it', 'We would look at the number of terms and any common factor, then let those point to the first step.', 'The assignment and one worked example from class'],
      test: ['Match equations to methods: factor, complete the square or use the formula', 'We would sort a small set first, then solve one of each kind.', 'A recent quiz or review packet'],
      confidence: ['Build an exponential model from a short story, one piece at a time', 'We would find the starting amount, then the growth factor, and test the model with an easy number.', 'A word problem your child skipped'],
    },
    faq: [
      ['My child did well in Algebra I. Why is this course harder?', 'There is more to choose from. Algebra I often signals the method, while Algebra II expects students to recognize it. I would spend time on how to read a problem before solving it.'],
      ['Can you help if Algebra I skills are the problem?', 'Yes. If factoring or fractions are getting in the way, we can work on them inside the current Algebra II problem, so your child doesn’t fall further from the class.'],
      ['What about graphing calculators?', 'If the class uses one, have it nearby. I would ask your child to predict the shape or an approximate answer first, then use the calculator to check it.'],
    ],
  },
  {
    id: 'trigonometry',
    name: 'Trigonometry',
    group: 'math',
    topics: 'Unit circle, identities, graphs',
    description:
      'Online Trigonometry tutoring with Saud, one-on-one, for the unit circle, identities and graphs. $75 for 60 minutes. See the unit circle worked through.',
    opening:
      'Trigonometry starts with triangles, then moves to a circle. Sine was a ratio of two sides, and suddenly it’s a height that can be negative. I help your child connect the two, so there is less to memorize.',
    figure: 'circle',
    example: {
      title: 'How can you find sin 150° without a chart?',
      problem: 'Find the exact values of sin 150° and cos 150°.',
      caption: 'On a circle of radius 1, the points at 30° and 150° are mirror images. They share a height of ½ and sit on opposite sides of the center.',
      steps: [
        ['Find where 150° lands.', 'It’s past 90° and short of 180°, so the point is in the upper left. Its height is positive and its horizontal position is negative.', '90° < 150° < 180°'],
        ['Measure back to the horizontal axis.', 'The gap to 180° is 30°. That’s the reference angle, and it’s one your child already knows.', '180° − 150° = 30°'],
        ['Use the 30° triangle.', 'With a hypotenuse of 1, its height is ½ and its base is √3/2.', 'sin 30° = 1/2\ncos 30° = √3/2'],
        ['Put the signs back.', 'The height stays positive. The horizontal position is left of center, so it’s negative.', 'sin 150° = 1/2\ncos 150° = −√3/2'],
      ],
      why: 'One small triangle gives you matching points in all four quarters of the circle. The picture tells you the signs.',
      tryIt: 'What are sin 210° and cos 210°?',
      answer: '210° is 30° past 180°, in the lower left, where both are negative. So sin 210° = −1/2 and cos 210° = −√3/2.',
    },
    topicNotes: [
      ['Unit circle', 'Rebuilding it from two triangles, with signs that come from the picture.'],
      ['Identities', 'Rewriting in sine and cosine, then looking for something that cancels.'],
      ['Graphs', 'Reading height, midline and period before plotting points.'],
      ['Right triangles', 'Choosing sine, cosine or tangent from the sides you have and the side you want.'],
    ],
    bringTip: {
      item: 'The unit circle or formula sheet your class uses',
      detail: 'We can work out which entries need to be memorized and which ones your child can rebuild.',
    },
    goals: {
      understand: ['Connect a right triangle to a point on the unit circle', 'We would place a 30° triangle inside the circle and see sine become a height.', 'The unit circle handout from class, filled in or blank'],
      homework: ['Rewrite one identity using only sine and cosine', 'Then we would simplify one side at a time and say why each change is allowed.', 'The assignment and your child’s list of identities'],
      test: ['Rebuild the unit circle from two triangles', 'We would practice until your child can recover a missing value instead of guessing it.', 'The test topics, and whether a unit circle will be provided'],
      confidence: ['Predict the shape of a sine graph before plotting any points', 'We would find its middle, its height and how often it repeats, then check the prediction.', 'A graph from class your child would like to understand better'],
    },
    faq: [
      ['Does my child have to memorize the unit circle?', 'Some classes require it, so check with the teacher. Either way, I would show your child how to rebuild it from two triangles. That gives them a way back if a value slips their mind.'],
      ['Identities feel like guesswork to my child. Is there a method?', 'There are good first moves: rewrite in sine and cosine, look for a squared term, combine fractions. We would practice picking one on purpose and saying what we hope it does.'],
      ['Do you help with both degrees and radians?', 'Yes. An angle in radians is the arc length divided by the radius. On the unit circle the radius is 1, so the angle and the arc length are the same number. Starting there, changing between the two is more than a conversion to remember.'],
    ],
  },
  {
    id: 'precalculus',
    name: 'Precalculus',
    group: 'math',
    topics: 'Composition, inverses, rational functions',
    description:
      'Online Precalculus tutoring with Saud, one-on-one, for composition, inverses and rational functions. $75 for 60 minutes. See a composition example.',
    opening:
      'Precalculus treats a whole function as something you can combine, reverse or take apart. The notation gets dense before the idea feels familiar. I like to slow it down and follow one number all the way through.',
    figure: 'machines',
    example: {
      title: 'Does the order matter?',
      problem: 'Let f(x) = 2x + 1 and g(x) = x². Find f(g(3)) and g(f(3)).',
      caption: 'The same input and the same two functions, in two orders. Squaring first gives 19. Doubling and adding 1 first gives 49.',
      steps: [
        ['Read from the inside out.', 'In f(g(3)), the 3 meets g first. The function written closest to the number does its work first.', 'f(g(3)): g, then f'],
        ['Follow the first path.', 'Square 3 to get 9. Then double it and add 1.', 'g(3) = 9\nf(9) = 19'],
        ['Now swap the order.', 'Double 3 and add 1 to get 7. Then square it.', 'f(3) = 7\ng(7) = 49'],
        ['Compare, then use x.', 'The same thinking works with a letter in place of the 3.', 'f(g(x)) = 2x² + 1\ng(f(x)) = (2x + 1)²'],
      ],
      why: 'Order matters because each function acts on whatever the one before it hands over.',
      tryIt: 'Is there any input where both orders give the same result?',
      answer: 'Set 2x² + 1 = (2x + 1)². That simplifies to 2x² + 4x = 0, so x = 0 or x = −2. At 0 both give 1, and at −2 both give 9.',
    },
    topicNotes: [
      ['Composition', 'Following an input through each function in the right order.'],
      ['Inverses', 'Undoing a function step by step, then composing in both orders to confirm that each gives back x.'],
      ['Rational functions', 'Telling zeros, holes and asymptotes apart by looking at the factors.'],
      ['Domain', 'Asking which inputs are allowed before calculating anything.'],
    ],
    bringTip: {
      item: 'One line of notation your child can’t read aloud',
      detail: 'If it’s hard to say in words, that’s a useful place to begin. We can translate it before solving anything.',
    },
    goals: {
      understand: ['Follow one number through two functions to see composition work', 'Once the path makes sense with a number, we would replace it with x.', 'A composition or inverse problem from class notes'],
      homework: ['Find where a rational function is undefined before going further', 'We would factor the top and bottom, then decide what each factor tells us about the graph.', 'The assignment and any graph your child has started'],
      test: ['Tell holes, asymptotes and zeros apart on one rational function', 'We would find the zeros, holes and vertical asymptotes from the factors, compare degrees for the ends of the graph, then sketch it.', 'The review guide, with the least familiar topic circled'],
      confidence: ['Undo a function one step at a time, then check the inverse', 'Trying one number is a quick way to catch a mistake, but it isn’t proof. To be sure, we would compose the two functions in both orders and see that each gives back x on its domain.', 'One function problem your child finished and would like to check'],
    },
    faq: [
      ['Is Precalculus tutoring only for students going on to Calculus?', 'No. The course stands on its own, and I would focus on what your child’s class is covering now. If Calculus is next, functions and algebra are good things to have settled.'],
      ['My child gets lost in the notation. Can that be fixed?', 'It can be practiced. I would have your child read each expression aloud in plain words before working on it. f(g(3)) becomes “do g to 3, then do f to the result.”'],
      ['Can we work on trigonometry topics from the Precalculus class?', 'Yes, if they are part of the course. Bring the class outline or current unit so we can work on the version your child is being asked to know.'],
    ],
  },
  {
    id: 'calculus-1',
    name: 'Calculus I',
    group: 'math',
    topics: 'Limits, derivatives, integrals',
    description:
      'Online Calculus I tutoring with Saud, one-on-one, for limits, derivatives and integrals. $75 for 60 minutes. See what a derivative means on a graph.',
    opening:
      'Calculus I asks for two things at once: a new idea and a lot of dependable algebra. When an answer goes wrong, it helps to know which one slipped. I work on both, starting with what the question means.',
    own: 'Taking it in college? You can book for yourself.',
    figure: 'secants',
    example: {
      title: 'What is a derivative measuring?',
      problem: 'How steep is the curve y = x² at the exact point where x = 1?',
      caption: 'The curve y = x² with two dashed lines through (1, 1) that also meet the curve farther along. As the second point moves closer, the slope goes from 3 to 2.5 and settles toward 2, the slope of the solid line.',
      steps: [
        ['Start with a slope we can find.', 'One point isn’t enough for a slope, so borrow a second one at x = 2.', '(4 − 1)/(2 − 1) = 3'],
        ['Move the second point closer.', 'At x = 1.5 the slope is 2.5. At x = 1.1 it’s 2.1. It seems to be heading somewhere.', '3, 2.5, 2.1, …'],
        ['Call the gap h and do the algebra.', 'The gap isn’t zero, so we may divide by it.', '((1 + h)² − 1)/h\n= (2h + h²)/h = 2 + h'],
        ['Let the gap shrink to zero.', 'As h gets close to 0, 2 + h gets close to 2. That limit is the derivative at x = 1.', 'slope = 2'],
      ],
      why: 'The limit gives the steepness at a single point, which ordinary slope can’t do by itself.',
      tryIt: 'Use the same steps at x = 3. What slope do you get?',
      answer: '((3 + h)² − 9)/h = 6 + h, which gets close to 6. The slope at x = 3 is 6.',
    },
    topicNotes: [
      ['Limits', 'Describing what a function approaches, even where it has no value.'],
      ['Derivatives', 'Connecting the rule to a slope and to a rate of change.'],
      ['Integrals', 'Building up a total from small pieces, then finding it efficiently.'],
      ['The algebra underneath', 'Factoring, fractions and exponents, practiced inside real Calculus problems.'],
    ],
    bringTip: {
      item: 'A full solution that came out wrong',
      detail: 'Every line helps. We can find where it changed course and see whether the calculus or the algebra needs work.',
    },
    goals: {
      understand: ['Watch a secant line become a tangent line', 'We would calculate a few slopes with numbers, then let the limit finish the job.', 'The definition of the derivative from your class notes'],
      homework: ['Name the rule each derivative needs before taking it', 'We would mark products, quotients and nested functions first, then work through one of them.', 'The problem set, with the first sticking point marked'],
      test: ['Set up several problems without finishing them', 'It’s a quick way to practice deciding whether a question calls for a limit, a derivative or an integral.', 'A past quiz or the list of sections covered'],
      confidence: ['Separate the calculus from the algebra in one problem', 'Seeing which part is already solid leaves a much smaller thing to fix.', 'A marked problem where the final answer was wrong'],
    },
    faq: [
      ['Do you tutor Calculus I for both high school and college students?', 'Yes, both. Bring the class outline or current unit, since the order and depth of topics can differ between courses.'],
      ['Taking derivatives is fine, but the word problems aren’t. What helps?', 'I would leave the calculus for later. First we would draw the situation, name what is changing and write how the quantities are related. The derivative comes in once there is something to differentiate.'],
      ['Is it a problem if the algebra is rusty?', 'It’s a good thing to know early. We can practice the exact algebra that a limit or derivative problem needs, at the moment it’s needed.'],
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    group: 'science',
    topics: 'Bonding, balancing equations, stoichiometry',
    description:
      'Online Chemistry tutoring with Saud, who holds a B.S. in Chemistry. Bonding, balancing equations and stoichiometry, one-on-one. $75 for 60 minutes.',
    opening:
      'Chemistry happens at two scales. There’s what you can see in a beaker, and there are the particles you can’t. I studied chemistry, and I help your child connect both to the symbols on the page.',
    figure: 'methane',
    example: {
      title: 'What are you allowed to change when you balance an equation?',
      problem: 'Methane burns in oxygen to make carbon dioxide and water. Balance CH₄ + O₂ → CO₂ + H₂O.',
      caption: 'The balanced reaction. Before and after, there is 1 carbon atom, 4 hydrogen atoms and 4 oxygen atoms.',
      steps: [
        ['Count before changing anything.', 'Carbon already matches. Hydrogen is 4 on the left and 2 on the right. Oxygen is 2 on the left and 3 on the right.', 'Carbon: 1 and 1\nHydrogen: 4 and 2\nOxygen: 2 and 3'],
        ['Fix hydrogen with a number in front.', 'Two water molecules have 4 hydrogen atoms. We can’t change the small 2 in H₂O, because that would make it a different substance.', 'CH₄ + O₂ → CO₂ + 2H₂O'],
        ['Leave oxygen for last.', 'The right side now has 2 + 2 = 4 oxygen atoms. Two O₂ molecules supply exactly 4.', 'CH₄ + 2O₂ → CO₂ + 2H₂O'],
        ['Count again.', 'Every element matches, so the equation is balanced.', 'Carbon: 1 and 1\nHydrogen: 4 and 4\nOxygen: 4 and 4'],
      ],
      why: 'The big numbers say how many molecules there are. The small ones say what each molecule is, so they stay put.',
      tryIt: 'Balance the equation for burning propane: C₃H₈ + O₂ → CO₂ + H₂O.',
      answer: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O. Both sides have 3 carbon, 8 hydrogen and 10 oxygen atoms.',
    },
    topicNotes: [
      ['Bonding', 'Drawing what the electrons are doing, then using that to explain the formula.'],
      ['Balancing equations', 'Keeping a running count of atoms and changing only the numbers in front.'],
      ['Stoichiometry', 'Moving from grams to moles and back, with units guiding each step.'],
      ['The mole', 'Treating it as a counting word, like a dozen, for very small things.'],
    ],
    bringTip: {
      item: 'The problem and the periodic table your class uses',
      detail: 'If it’s a lab question, bring the data table too. The units there often point to the first step.',
    },
    goals: {
      understand: ['Draw what the electrons do in an ionic bond and a covalent bond', 'We would sketch one example of each and compare what is transferred with what is shared.', 'A bonding diagram or notes page that’s unclear'],
      homework: ['Balance one equation by keeping an atom count for each side', 'Your child would try the next one and tell me why each number goes where it does.', 'The assignment, with your child’s attempts still on it'],
      test: ['Walk one stoichiometry problem from grams to moles to grams', 'We would write units on every line, so your child can spot a flipped ratio before calculating.', 'The study guide or a practice test'],
      confidence: ['Read a chemical formula aloud and say what each number counts', 'From there we would count the atoms in a slightly longer formula, then in a whole equation.', 'One formula or equation from this week’s class'],
    },
    faq: [
      ['What is your chemistry background?', 'I graduated summa cum laude from Virginia Commonwealth University with a Bachelor of Science in Chemistry, and I have 10+ years of tutoring experience.'],
      ['Stoichiometry has my child completely lost. Where do you begin?', 'With the balanced equation and what its numbers mean. I would ask your child to predict a simple ratio of molecules before we bring in grams. The conversions make more sense once that ratio does.'],
      ['What if the math is the hard part of chemistry?', 'Then we work on that math in context. Ratios, scientific notation and rearranging a formula are easier to practice when your child can see what each number stands for.'],
    ],
  },
  {
    id: 'biology',
    name: 'Biology',
    group: 'science',
    topics: 'Cell biology, genetics, ecology',
    description:
      'Online Biology tutoring with Saud, one-on-one, for cell biology, genetics and ecology. $75 for 60 minutes. See a Punnett square explained clearly.',
    opening:
      'Biology can look like one very long vocabulary list. The words are easier to keep when each has a job in a process your child can explain. I start with the process, then add the terms.',
    figure: 'punnett',
    example: {
      title: 'What does a Punnett square really tell you?',
      problem: 'In pea plants, purple flowers (P) are dominant over white (p). Two Pp plants are crossed. What is the chance that an offspring has white flowers?',
      caption: 'Each parent can pass on P or p. The four equally likely combinations are PP, Pp, Pp and pp. Three give purple flowers and one gives white.',
      steps: [
        ['Ask what each parent can pass on.', 'A Pp plant carries both versions and gives one of them to each offspring. The two are equally likely.', 'P or p'],
        ['Label the square, then fill it in.', 'One parent goes across the top and the other down the side. Each box combines one letter from each.', 'PP, Pp, Pp, pp'],
        ['Turn letters into flowers.', 'One P is enough for purple. Only pp gives white.', '3 purple : 1 white'],
        ['Say what the number means.', 'Each offspring has a 1 in 4 chance of white flowers. Four offspring won’t always split exactly 3 and 1.', 'chance of white = 1/4'],
      ],
      why: 'The boxes show chances for each offspring. They aren’t a promise about any particular four.',
      tryIt: 'Cross a Pp plant with a pp plant. What is the chance of white flowers now?',
      answer: 'The boxes are Pp, Pp, pp and pp. Two of the four are pp, so the chance is 1/2.',
    },
    topicNotes: [
      ['Cell biology', 'Following materials and signals through the cell, one job at a time.'],
      ['Genetics', 'Moving between genes, traits and probability without mixing up the terms.'],
      ['Ecology', 'Tracing energy and matter through a food web, and predicting what a change would do.'],
      ['Reading data', 'Saying what a graph or lab table shows before explaining why.'],
    ],
    bringTip: {
      item: 'The diagram or vocabulary list for the current unit',
      detail: 'Put a small mark beside words your child recognizes but can’t explain. Those are good ones to start with.',
    },
    goals: {
      understand: ['Trace one process through the cell from start to finish', 'We might follow how a cell uses information in a gene to make a protein, and give each new word a job along the way.', 'The class diagram with the most unfamiliar words'],
      homework: ['Fill in one Punnett square and explain what each box means', 'Then your child would set up the next cross and tell me what they expect before filling it in.', 'The genetics worksheet or questions due next'],
      test: ['Turn a vocabulary list into a few cause-and-effect chains', 'Linking terms in order gives your child more than one way to recall each of them.', 'The vocabulary list for the unit'],
      confidence: ['Explain a food web in everyday words, then add the science terms', 'Starting with what your child already knows shows that the new words are names for familiar ideas.', 'An ecology page your child partly understands'],
    },
    faq: [
      ['My child memorizes the terms and still does badly on tests. What would you change?', 'I would have your child explain how two terms are connected, not only define them. Test questions often ask what happens next or why, and that takes practice of its own.'],
      ['Can you help with lab reports?', 'I can help your child read the data, connect it to the idea being tested and organize an explanation. The writing and conclusions should stay their own.'],
      ['Your degree is in chemistry. How does that help with biology?', 'A good deal of biology is chemistry inside living things: enzymes, membranes, energy and DNA. I use that background to explain why a process works, at the level your child’s class needs.'],
    ],
  },
  {
    id: 'physics',
    name: 'Physics',
    group: 'science',
    topics: 'Motion, forces, energy',
    description:
      'Online algebra-based Physics tutoring with Saud, one-on-one, for motion, forces and energy. $75 for 60 minutes. See a motion problem explained with a picture.',
    opening:
      'Physics problems hide a small story inside a paragraph of numbers. Something speeds up, falls or gets pushed. I help your child draw that story first, so choosing an equation stops being a guess.',
    figure: 'motion',
    example: {
      title: 'Why isn’t it just speed times time?',
      problem: 'A cyclist starts from rest and gains 2 m/s of speed every second for 4 seconds. How far does the cyclist travel?',
      caption: 'Each dot is one second later. The gaps grow because the cyclist keeps getting faster. The shaded area under the speed graph is the distance, 16 meters.',
      steps: [
        ['Find the speed at the end.', 'Gaining 2 m/s each second for 4 seconds brings the cyclist from 0 to 8 m/s.', '2 × 4 = 8 m/s'],
        ['Stop before multiplying 8 by 4.', 'That would give 32 meters, but only for a cyclist who was going 8 m/s the whole way. This one started from rest.', '8 m/s is only the final speed'],
        ['Use the average speed.', 'The speed climbs steadily from 0 to 8, so its average is halfway between.', '(0 + 8) ÷ 2 = 4 m/s'],
        ['Now multiply by the time.', 'An average of 4 m/s for 4 seconds covers 16 meters, which matches the last dot in the drawing.', '4 × 4 = 16 m'],
      ],
      why: 'Speed times time works when the speed stays put. When it changes steadily, use the average.',
      tryIt: 'The cyclist keeps speeding up the same way for 6 seconds in total. How far is that from the start?',
      answer: 'The final speed is 2 × 6 = 12 m/s, so the average is 6 m/s. Over 6 seconds that is 36 meters.',
    },
    topicNotes: [
      ['Motion', 'Telling position, speed and acceleration apart, using a sketch and a graph of the same trip.'],
      ['Forces', 'Drawing every push and pull on one object before writing any equation.'],
      ['Energy', 'Following energy from one form to another and checking that the total adds up.'],
      ['Units', 'Letting the units show when an equation has been set up the wrong way round.'],
    ],
    bringTip: {
      item: 'One word problem and the equation sheet your class uses',
      detail: 'Underline what the question asks for. If your child has already drawn a sketch, bring that as well.',
    },
    goals: {
      understand: ['Compare speed and acceleration using one short trip', 'We would describe the trip in words, sketch it, then graph it, and see what each version makes easy to notice.', 'The notes or graph where the two ideas got mixed up'],
      homework: ['Draw the forces on one object, then write the equation from the drawing', 'Your child would do the next diagram alone and explain where each arrow comes from.', 'The problem set, including any sketches so far'],
      test: ['Sort a few review problems by which idea they need', 'Deciding between motion, forces and energy before calculating is a skill we can practice by itself.', 'The review packet and the class equation sheet'],
      confidence: ['Predict what will happen before doing any calculation', 'We would then work out the numbers and see how close the prediction came, starting with an everyday example.', 'A problem your child could describe but not solve'],
    },
    faq: [
      ['My child knows the equations but can’t tell which one to use. What do you do?', 'I would put the equation sheet away for a few minutes. We would draw the situation, list what is known and name what is missing. That usually narrows the sheet to one or two choices.'],
      ['Is this for physics with calculus or without it?', 'These sessions are for algebra-based physics. If the class uses calculus, email me a recent assignment before you book. I look at each request and tell you whether I can help.'],
      ['What if the algebra is what goes wrong?', 'We can separate the two. First we agree on the physics and write the equation, then we slow down on rearranging it. Your child will see which half needs the practice.'],
    ],
  },
];
