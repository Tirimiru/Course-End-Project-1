(function() {
    'use strict';
    
    console.log('🔄 products.js loading...');
    
    class ProductManager {
        constructor() {
            console.log('ProductManager constructor');
            this.products = [];
            this.currentCategory = 'all';
        }

        async init(category = 'all') {
            console.log('ProductManager init with category:', category);
            this.currentCategory = category;
            await this.loadProducts();
        }

        async loadProducts() {
            const container = document.getElementById('products-container');
            if (!container) {
                console.log('Products container not found');
                return;
            }

            container.innerHTML = '<div class="loading">Loading products...</div>';

            try {
                this.products = [
                    {
                        id: '1',
                        name: 'Classic Eggs Benedict',
                        price: 24.00,
                        category: 'breakfast',
                        image: 'images/breakfast/eggs-benedict.jpg',
                        description: 'Two perfectly poached cage-free eggs and Canadian bacon served on a toasted English muffin, all topped with a rich and creamy house-made hollandaise sauce. Served with your choice of breakfast potatoes or fresh seasonal fruit.'
                    },
                    {
                        id: '2',
                        name: 'The "Farmhouse" Breakfast Skillet',
                        price: 28.00,
                        category: 'breakfast',
                        image: 'images/breakfast/farmhouse-skillet.jpg',
                        description: 'A hearty, single-skillet dish filled with roasted red potatoes, caramelized onions, bell peppers, and your choice of applewood-smoked bacon, pork sausage, or vegetarian chorizo. Topped with melted cheddar-jack cheese and two eggs cooked any style. Served with a side of toasted sourdough.'
                    },
                    {
                        id: '3',
                        name: 'Brioche French Toast',
                        price: 18,
                        category: 'breakfast',
                        image: 'images/breakfast/brioche-french-toast.jpg',
                        description: 'Thick-cut brioche bread dipped in a vanilla and cinnamon-infused custard, grilled to a golden brown. Served with powdered sugar, warm maple syrup, and a choice of fresh berry compote or caramelised bananas.'
                    },
                    {
                        id: '4',
                        name: 'The "Green Goddess" Avocado Toast',
                        price: 20,
                        category: 'breakfast',
                        image: 'images/breakfast/avocado-toast.jpg',
                        description: 'House-made multigrain bread, toasted and topped with smashed avocado, a drizzle of extra virgin olive oil, Maldon sea salt, and a sprinkle of red pepper flakes. Served with a choice of two cage-free eggs (poached or fried), cherry tomatoes, and microgreens.'
                    },
                    {
                        id: '5',
                        name: 'Signature Breakfast Burrito',
                        price: 24,
                        category: 'breakfast',
                        image: 'images/breakfast/breakfast-burrito.jpg',
                        description: 'A large flour tortilla stuffed with scrambled eggs, crispy bacon or chorizo, roasted potatoes, black beans, and Monterey Jack cheese. Grilled until crispy and served with a side of salsa roja, crema, and pickled jalapeños.'
                    },
                    {
                        id: '6',
                        name: 'Lemon & Blueberry Ricotta Pancakes',
                        price: 20,
                        category: 'breakfast',
                        image: 'images/breakfast/ricotta-pancakes.jpg',
                        description: 'Fluffy buttermilk pancakes filled with fresh wild blueberries and dollops of creamy ricotta cheese, finished with a hint of fresh lemon zest. Served with warm blueberry-maple compote and whipped butter.'
                    },
                    {
                        id: '7',
                        name: 'The "Counter" Cheeseburger',
                        price: 20,
                        category: 'lunch',
                        image: 'images/lunch/cheeseburger.jpg',
                        description: 'A house-blend beef patty (brisket and chuck), seared on a flat-top griddle until crispy-edged, topped with melted American cheese, shredded lettuce, tomato, onion, and house-made pickles. Served on a toasted brioche bun with a side of seasoned fries or a simple mixed green salad.'
                    },
                    {
                        id: '8',
                        name: 'Classic Chicken Salad Sandwich',
                        price: 20,
                        category: 'lunch',
                        image: 'images/lunch/chicken-salad-sandwich.jpg',
                        description: 'All-white-meat chicken salad, made in-house with tarragon, grapes, toasted almonds, and a light lemon-herb mayonnaise, served on a buttery, toasted croissant. Accompanied by a choice of kettle-cooked chips, a cup of soup, or a side salad.'
                    },
                    {
                        id: '9',
                        name: 'Bistro Steak Salad',
                        price: 27,
                        category: 'lunch',
                        image: 'images/lunch/steak-salad.jpg',
                        description: 'Sliced, herb-marinated grilled flank steak served atop a bed of mixed greens, with crumbled blue cheese, roasted cherry tomatoes, thinly sliced red onion, and crispy shallots. Tossed in a balsamic vinaigrette.'
                    },
                    {
                        id: '10',
                        name: 'Harvest Grain Bowl',
                        price: 22,
                        category: 'lunch',
                        image: 'images/lunch/harvest-grain-bowl.jpg',
                        description: 'A base of warm farro or quinoa topped with roasted seasonal vegetables (like butternut squash and Brussels sprouts), crumbled goat cheese, candied pecans, dried cranberries, and fresh kale. Served with a lemon-tahini dressing on the side. Add grilled chicken or salmon for an additional charge.'
                    },
                    {
                        id: '11',
                        name: 'Soup & Half Sandwich Combo',
                        price: 20,
                        category: 'lunch',
                        image: 'images/lunch/soup-sandwich-combo.jpg',
                        description: 'A cup of the soup of the day (e.g., creamy tomato basil, loaded baked potato, or a seasonal butternut squash) paired with half of a classic sandwich—choose from Turkey & Swiss on rye, Tuna Salad on whole wheat, or a simple Grilled Cheese on sourdough.'
                    },
                    {
                        id: '12',
                        name: 'Fried Green Tomato BLT',
                        price: 20,
                        category: 'lunch',
                        image: 'images/lunch/green-tomato-BLT.jpg',
                        description: 'A Southern-inspired twist on the classic. Crispy fried green tomatoes, applewood-smoked bacon, fresh lettuce, and pimento cheese spread on thick-cut Texas toast.'
                    },
                    {
                        id: '13',
                        name: 'Pan-Seared Salmon',
                        price: 30,
                        category: 'dinner',
                        image: 'images/dinner/seared-salmon.jpg',
                        description: 'A sustainably sourced salmon fillet with crispy skin, served over a bed of creamy lemon-herb risotto or garlic mashed potatoes. Accompanied by sautéed seasonal greens (such as spinach or haricots verts) and finished with a light beurre blanc or dill-yogurt sauce.'
                    },
                    {
                        id: '14',
                        name: 'Mushroom & Truffle Risotto',
                        price: 28,
                        category: 'dinner',
                        image: 'images/dinner/mushroom-truffle-risotto.jpg',
                        description: 'A creamy Arborio rice risotto, slow-cooked with a blend of wild mushrooms (cremini, shiitake, oyster), finished with Parmesan cheese, white truffle oil, and fresh parsley. Topped with a handful of crispy Maitake mushrooms for texture. (Vegetarian, can be made vegan upon request).'
                    },
                    {
                        id: '15',
                        name: 'Braised Short Rib',
                        price: 20,
                        category: 'dinner',
                        image: 'images/dinner/short-ribs.jpg',
                        description: 'Bone-in short ribs, slow-braised for hours in a rich red wine and beef stock until fork-tender. Served over creamy polenta or buttery mashed potatoes, with roasted root vegetables (carrots, parsnips) and a spoonful of the reduced braising liquid as a sauce.'
                    },
                    {
                        id: '16',
                        name: 'Grilled Flat Iron Steak',
                        price: 38,
                        category: 'dinner',
                        image: 'images/dinner/flat-iron-steak.jpg',
                        description: 'A tender, well-marbled flat iron steak, grilled to order and sliced against the grain. Served with crispy fingerling potatoes, blistered cherry tomatoes, and a dollop of compound herb butter or a side of rich peppercorn sauce.'
                    },
                    {
                        id: '17',
                        name: 'Butternut Squash Ravioli',
                        price: 26,
                        category: 'dinner',
                        image: 'images/dinner/Butternut-Squash-Ravioli.jpg',
                        description: 'House-made or high-quality filled ravioli, tossed in a brown butter and sage sauce, topped with toasted pine nuts, crumbled amaretti cookies (for a sweet-savory crunch), and a generous shaving of Parmesan cheese.'
                    },
                    {
                        id: '18',
                        name: 'Half-Roasted Chicken',
                        price: 20,
                        category: 'dinner',
                        image: 'images/dinner/chicken-wild-rice.jpg',
                        description: 'A half-chicken, brined and roasted until the skin is crackly-crisp and the meat is juicy. Served with natural pan jus, a helping of wild rice pilaf or smashed potatoes, and a side of honey-roasted carrots or broccolini.'
                    },

                ];

                this.renderProducts();
                
            } catch (error) {
                console.error('Error loading products:', error);
                container.innerHTML = '<div class="error">Failed to load products</div>';
            }
        }

        filterByCategory(products) {
            if (this.currentCategory === 'all') {
                return products;
            }
            return products.filter(product => product.category === this.currentCategory);
        }

        renderProducts() {
            const container = document.getElementById('products-container');
            if (!container) return;

            const filteredProducts = this.filterByCategory(this.products);

            if (filteredProducts.length === 0) {
                container.innerHTML = '<div class="no-results">No products found in this category</div>';
                return;
            }

            let html = '';
            filteredProducts.forEach(product => {
                html += `
                    <div class="product-card" data-id="${product.id}">
                        <div class="product-image">
                            <img src="${product.image}" alt="${product.name}" loading="lazy"
                                 onerror="this.src='https://via.placeholder.com/300x200?text=Product'">
                        </div>
                        
                        <div class="product-info">
                            <h3 class="product-title">${product.name}</h3>
                            <p class="product-description">${product.description}</p>
                            
                            <div class="product-footer">
                                <span class="product-price">$${product.price.toFixed(2)}</span>
                                <button class="add-to-cart-btn" 
                                        onclick='cart.addItem(${JSON.stringify(product).replace(/'/g, "\\'")})'>
                                    <span class="btn-icon">+</span>
                                    Add
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            });

            container.innerHTML = html;
        }

        // Method to change category and refresh products
        setCategory(category) {
            this.currentCategory = category;
            this.renderProducts();
        }
        
    }

    // Create global product manager
    window.productManager = new ProductManager();
    console.log('✅ products.js loaded');
})();

    document.addEventListener('DOMContentLoaded', () => {
        productManager.init('all');
    });
