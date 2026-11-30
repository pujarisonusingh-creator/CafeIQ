export type RecipeGuide = {
  itemId: string
  prepMinutes: number
  cookMinutes: number
  serving: string
  equipment: string
  allergens: string
  steps: string[]
}

/** Methods for the sample menu. Costs stay calculated from recipes.csv and ingredient prices. */
export const recipeGuides: RecipeGuide[] = [
  { itemId: 'ESP001', prepMinutes: 1, cookMinutes: 1, serving: '1 cup, 30 ml', equipment: 'Espresso machine, tamper, 18 g basket', allergens: 'None in the cup', steps: ['Flush the group head.', 'Dose 18 g, distribute, and tamp level.', 'Extract 30 ml in 25–30 seconds into a warm cup.', 'Serve at once.'] },
  { itemId: 'AME001', prepMinutes: 1, cookMinutes: 2, serving: '1 cup, 180 ml', equipment: 'Espresso machine, kettle', allergens: 'None', steps: ['Pull a double espresso, 18 g in and 36 ml out.', 'Add 140 ml hot water off the boil.', 'Serve without milk.'] },
  { itemId: 'CAP001', prepMinutes: 2, cookMinutes: 2, serving: '1 cup, 180 ml', equipment: 'Espresso machine, steam wand, pitcher', allergens: 'Milk', steps: ['Steam 150 ml cold milk to about 60°C with a thin foam.', 'Pull 18 g of coffee to 36 ml.', 'Pour the milk through the crema and finish with a small cap of foam.'] },
  { itemId: 'LAT001', prepMinutes: 2, cookMinutes: 2, serving: '1 cup, 240 ml', equipment: 'Espresso machine, steam wand, pitcher', allergens: 'Milk', steps: ['Steam 220 ml milk to a silky microfoam, about 60°C.', 'Pull a double espresso.', 'Pour in a thin stream so the milk folds into the coffee.'] },
  { itemId: 'MOC001', prepMinutes: 2, cookMinutes: 3, serving: '1 cup, 240 ml', equipment: 'Espresso machine, steam wand, pitcher', allergens: 'Milk', steps: ['Add 25 ml chocolate syrup to the cup.', 'Pull a double espresso onto the syrup and stir.', 'Steam 180 ml milk and pour it in.'] },
  { itemId: 'CCO001', prepMinutes: 3, cookMinutes: 2, serving: '1 glass, 300 ml', equipment: 'Blender or shaker, glass', allergens: 'Milk', steps: ['Shake or blend 24 g coffee, 150 ml cold milk, and 10 g sugar with ice.', 'Strain or pour into a chilled glass.', 'Serve with the ice from the build, about 120 g.'] },
  { itemId: 'CBR001', prepMinutes: 1, cookMinutes: 1, serving: '1 glass, 250 ml', equipment: 'Cold-brew keg or bottle, glass', allergens: 'None', steps: ['The concentrate is already steeped. Pour 25 g concentrate worth of the batch.', 'Add cold water if the batch is concentrate, then 120 g ice.', 'Stir once and serve.'] },
  { itemId: 'ICL001', prepMinutes: 2, cookMinutes: 2, serving: '1 glass, 300 ml', equipment: 'Espresso machine, glass', allergens: 'Milk', steps: ['Fill the glass with 120 g ice and 180 ml cold milk.', 'Pull a double espresso.', 'Pour the espresso over the milk so it ribbons through.'] },
  { itemId: 'MAS001', prepMinutes: 2, cookMinutes: 6, serving: '1 cup, 180 ml', equipment: 'Saucepan, strainer', allergens: 'Milk', steps: ['Simmer 8 g tea, 10 g sugar, and a pinch of ginger in a little water for 2 minutes.', 'Add 100 ml milk and bring it back to a boil.', 'Strain into a cup.'] },
  { itemId: 'GRE001', prepMinutes: 1, cookMinutes: 3, serving: '1 pot, 200 ml', equipment: 'Kettle, pot', allergens: 'None', steps: ['Heat water to about 80°C, not a rolling boil.', 'Steep 6 g leaves for 2 to 3 minutes.', 'Strain. Do not add milk.'] },
  { itemId: 'LEM001', prepMinutes: 2, cookMinutes: 4, serving: '1 glass, 220 ml', equipment: 'Kettle, strainer', allergens: 'None', steps: ['Steep 6 g tea in hot water for 3 minutes and strain.', 'Stir in 10 g sugar and 25 g lemon.', 'Serve hot, or over a little ice if asked.'] },
  { itemId: 'SAN001', prepMinutes: 4, cookMinutes: 3, serving: '1 sandwich', equipment: 'Grill or tawa, knife', allergens: 'Gluten, milk', steps: ['Butter two slices from about 0.15 loaf.', 'Fill with cucumber, tomato, onion, and a pinch of salt and pepper.', 'Grill until the bread is even gold. Cut on the diagonal.'] },
  { itemId: 'CHS001', prepMinutes: 4, cookMinutes: 3, serving: '1 sandwich', equipment: 'Grill or tawa', allergens: 'Gluten, milk', steps: ['Butter the bread and lay 40 g cheese inside.', 'Grill on a medium tawa until the cheese slumps.', 'Cut and serve while the cheese is still soft.'] },
  { itemId: 'GAR001', prepMinutes: 3, cookMinutes: 6, serving: '2 pieces', equipment: 'Oven or tawa', allergens: 'Gluten, milk', steps: ['Mix 20 g soft butter with a crushed garlic clove and a little salt.', 'Spread it on bread cut from 0.12 loaf.', 'Toast until the edges colour.'] },
  { itemId: 'CRO001', prepMinutes: 1, cookMinutes: 4, serving: '1 piece', equipment: 'Oven', allergens: 'Gluten, milk', steps: ['Heat the oven to 180°C.', 'Warm one baked croissant for 3 to 4 minutes.', 'Serve on a plate. This item is bought in, not laminated in house.'] },
  { itemId: 'BRW001', prepMinutes: 1, cookMinutes: 0, serving: '1 piece', equipment: 'None', allergens: 'Gluten, milk, egg', steps: ['Plate one brownie from the bakery delivery.', 'Do not reheat. The crumb should stay fudgy.'] },
  { itemId: 'MUF001', prepMinutes: 1, cookMinutes: 2, serving: '1 piece', equipment: 'Oven, optional', allergens: 'Gluten, milk, egg', steps: ['If the muffin is cool, warm it for 2 minutes at 160°C.', 'Serve one piece. It is a purchased bake.'] },
  { itemId: 'CKE001', prepMinutes: 1, cookMinutes: 0, serving: '1 slice', equipment: 'Knife', allergens: 'Gluten, milk, egg', steps: ['Cut one slice from the chilled cake if it was not pre-portioned.', 'Plate with the cut face forward.'] },
  { itemId: 'CHE001', prepMinutes: 1, cookMinutes: 0, serving: '1 slice', equipment: 'Knife', allergens: 'Gluten, milk, egg', steps: ['Keep the cake refrigerated until the ticket is fired.', 'Plate one slice. Do not leave it at the pass.'] },
  { itemId: 'SHT001', prepMinutes: 1, cookMinutes: 1, serving: 'Added to a drink', equipment: 'Espresso machine', allergens: 'None', steps: ['Pull an extra 9 g shot, about 18 ml.', 'Add it to the drink already on the ticket.', 'This line is not sold as its own cup.'] },
]
