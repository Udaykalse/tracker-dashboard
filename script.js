// script.js
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const goalForm = document.getElementById('goal-form');
    const goalTitleInput = document.getElementById('goal-title');
    const goalXpInput = document.getElementById('goal-xp');
    const goalsContainer = document.getElementById('goals-container');
    const emptyState = document.getElementById('empty-state');
    const currentXpElement = document.getElementById('current-xp');
    const nextLevelXpElement = document.getElementById('next-level-xp');
    const xpBar = document.getElementById('xp-bar');
    const levelElement = document.getElementById('level');
    const totalGoalsElement = document.getElementById('total-goals');
    const completedGoalsElement = document.getElementById('completed-goals');
    const levelUpModal = document.getElementById('level-up-modal');
    const closeModalButton = document.getElementById('close-modal');
    const newLevelElement = document.getElementById('new-level');
    const filterAllButton = document.getElementById('filter-all');
    const filterActiveButton = document.getElementById('filter-active');
    const filterCompletedButton = document.getElementById('filter-completed');
    
    // State
    let goals = JSON.parse(localStorage.getItem('learningTrackerGoals')) || [];
    let userData = JSON.parse(localStorage.getItem('learningTrackerUser')) || {
        xp: 0,
        level: 1,
        totalGoals: 0,
        completedGoals: 0
    };
    
    let currentFilter = 'all';
    
    // Initialize the app
    function init() {
        updateStats();
        renderGoals();
        setupEventListeners();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        goalForm.addEventListener('submit', addGoal);
        closeModalButton.addEventListener('click', closeLevelUpModal);
        filterAllButton.addEventListener('click', () => setFilter('all'));
        filterActiveButton.addEventListener('click', () => setFilter('active'));
        filterCompletedButton.addEventListener('click', () => setFilter('completed'));
    }
    
    // Add a new goal
    function addGoal(e) {
        e.preventDefault();
        
        const title = goalTitleInput.value.trim();
        const xpValue = parseInt(goalXpInput.value);
        
        if (!title) return;
        
        const newGoal = {
            id: Date.now(),
            title,
            xp: xpValue,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        goals.push(newGoal);
        saveGoals();
        renderGoals();
        
        // Reset form
        goalForm.reset();
        goalTitleInput.focus();
        
        // Show animation for new goal
        const newGoalElement = document.querySelector(`[data-id="${newGoal.id}"]`);
        if (newGoalElement) {
            newGoalElement.classList.add('pulse');
            setTimeout(() => {
                newGoalElement.classList.remove('pulse');
            }, 500);
        }
    }
    
    // Toggle goal completion
    function toggleGoal(id) {
        const goal = goals.find(g => g.id === id);
        if (!goal) return;
        
        goal.completed = !goal.completed;
        
        if (goal.completed) {
            // Add XP when completing a goal
            userData.xp += goal.xp;
            userData.completedGoals += 1;
            
            // Check for level up
            checkLevelUp();
        } else {
            // Remove XP when uncompleting a goal
            userData.xp = Math.max(0, userData.xp - goal.xp);
            userData.completedGoals = Math.max(0, userData.completedGoals - 1);
        }
        
        saveGoals();
        saveUserData();
        updateStats();
        renderGoals();
    }
    
    // Delete a goal
    function deleteGoal(id) {
        if (!confirm('Are you sure you want to delete this goal?')) return;
        
        const goalIndex = goals.findIndex(g => g.id === id);
        if (goalIndex === -1) return;
        
        // If the goal was completed, remove its XP
        if (goals[goalIndex].completed) {
            userData.xp = Math.max(0, userData.xp - goals[goalIndex].xp);
            userData.completedGoals = Math.max(0, userData.completedGoals - 1);
            saveUserData();
            updateStats();
        }
        
        goals.splice(goalIndex, 1);
        saveGoals();
        renderGoals();
    }
    
    // Check if user leveled up
    function checkLevelUp() {
        const xpNeededForNextLevel = userData.level * 100;
        
        if (userData.xp >= xpNeededForNextLevel) {
            userData.level += 1;
            saveUserData();
            showLevelUpModal();
        }
    }
    
    // Show level up modal
    function showLevelUpModal() {
        newLevelElement.textContent = userData.level;
        levelUpModal.classList.remove('hidden');
        
        // Add confetti effect
        createConfetti();
    }
    
    // Close level up modal
    function closeLevelUpModal() {
        levelUpModal.classList.add('hidden');
    }
    
    // Create confetti effect
    function createConfetti() {
        const colors = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background-color: ${colors[Math.floor(Math.random() * colors.length)]};
                top: -10px;
                left: ${Math.random() * 100}vw;
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                animation: confetti ${1 + Math.random() * 2}s linear forwards;
                z-index: 1000;
            `;
            
            document.body.appendChild(confetti);
            
            // Remove confetti after animation
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }
    }
    
    // Set filter for goals
    function setFilter(filter) {
        currentFilter = filter;
        
        // Update active filter button
        filterAllButton.className = 'px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-lg';
        filterActiveButton.className = 'px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-lg';
        filterCompletedButton.className = 'px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-lg';
        
        if (filter === 'all') {
            filterAllButton.className = 'px-3 py-1 bg-indigo-600 text-white text-sm rounded-lg';
        } else if (filter === 'active') {
            filterActiveButton.className = 'px-3 py-1 bg-indigo-600 text-white text-sm rounded-lg';
        } else if (filter === 'completed') {
            filterCompletedButton.className = 'px-3 py-1 bg-indigo-600 text-white text-sm rounded-lg';
        }
        
        renderGoals();
    }
    
    // Render goals based on current filter
    function renderGoals() {
        // Filter goals
        let filteredGoals = goals;
        if (currentFilter === 'active') {
            filteredGoals = goals.filter(goal => !goal.completed);
        } else if (currentFilter === 'completed') {
            filteredGoals = goals.filter(goal => goal.completed);
        }
        
        // Show/hide empty state
        if (filteredGoals.length === 0) {
            emptyState.classList.remove('hidden');
            goalsContainer.innerHTML = '';
            goalsContainer.appendChild(emptyState);
        } else {
            emptyState.classList.add('hidden');
            
            // Sort goals: completed at bottom, then by creation date
            filteredGoals.sort((a, b) => {
                if (a.completed && !b.completed) return 1;
                if (!a.completed && b.completed) return -1;
                return new Date(b.createdAt) - new Date(a.createdAt);
            });
            
            // Render goals
            goalsContainer.innerHTML = filteredGoals.map(goal => `
                <div class="goal-item bg-white border border-gray-200 rounded-lg p-4 fade-in ${goal.completed ? 'goal-completed' : ''}" data-id="${goal.id}">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <button class="w-6 h-6 rounded-full border-2 ${goal.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'} flex items-center justify-center mr-3" 
                                    onclick="app.toggleGoal(${goal.id})">
                                ${goal.completed ? '<i class="fas fa-check text-white text-xs"></i>' : ''}
                            </button>
                            <div>
                                <h3 class="font-medium ${goal.completed ? 'text-gray-500 line-through' : 'text-gray-800'}">${goal.title}</h3>
                                <div class="flex items-center text-sm text-gray-500 mt-1">
                                    <span class="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded mr-2">${goal.xp} XP</span>
                                    <span>${formatDate(goal.createdAt)}</span>
                                </div>
                            </div>
                        </div>
                        <button class="text-gray-400 hover:text-red-500 transition duration-200" onclick="app.deleteGoal(${goal.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    // Update user stats
    function updateStats() {
        // Update XP and level
        const xpNeededForNextLevel = userData.level * 100;
        const xpProgress = Math.min(100, (userData.xp / xpNeededForNextLevel) * 100);
        
        currentXpElement.textContent = userData.xp;
        nextLevelXpElement.textContent = xpNeededForNextLevel;
        levelElement.textContent = userData.level;
        xpBar.style.width = `${xpProgress}%`;
        
        // Update goal counts
        userData.totalGoals = goals.length;
        totalGoalsElement.textContent = userData.totalGoals;
        completedGoalsElement.textContent = userData.completedGoals;
    }
    
    // Format date for display
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    
    // Save goals to localStorage
    function saveGoals() {
        localStorage.setItem('learningTrackerGoals', JSON.stringify(goals));
    }
    
    // Save user data to localStorage
    function saveUserData() {
        localStorage.setItem('learningTrackerUser', JSON.stringify(userData));
    }
    
    // Make functions available globally for inline event handlers
    window.app = {
        toggleGoal,
        deleteGoal
    };
    
    // Initialize the app
    init();
});