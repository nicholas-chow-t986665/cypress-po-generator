<template>
  <div class="test-component" data-testid="test-component">
    <header id="test-header">Test Component</header>
    
    <div class="content-section" data-cy="content-area">
      <p>This is a test component for the Cypress PO Generator</p>
      
      <input 
        type="text" 
        id="search-input" 
        name="search" 
        placeholder="Search here..." 
        data-testid="search-field"
      />
      
      <button 
        id="submit-button" 
        class="primary-button" 
        data-cy="submit"
      >
        Submit
      </button>
      
      <ul class="results-list">
        <li v-for="item in items" :key="item.id" :data-item-id="item.id">
          {{ item.name }}
        </li>
      </ul>
    </div>
    
    <footer aria-label="Component Footer">
      <a href="#" class="footer-link">Help</a>
      <a href="#" class="footer-link">About</a>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'TestComponent',
  data() {
    return {
      items: [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
        { id: 3, name: 'Item 3' }
      ]
    };
  },
  methods: {
    search() {
      // Search method
      console.log('Searching...');
    },
    submit() {
      // Submit method
      console.log('Submitting...');
    }
  }
};
</script>

<style scoped>
.test-component {
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 20px;
  max-width: 500px;
  margin: 0 auto;
}

#test-header {
  font-size: 24px;
  margin-bottom: 20px;
}

.content-section {
  margin-bottom: 20px;
}

.primary-button {
  background-color: #4CAF50;
  color: white;
  padding: 10px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.results-list {
  list-style-type: none;
  padding: 0;
  margin-top: 20px;
}

.results-list li {
  padding: 10px;
  border-bottom: 1px solid #eee;
}

.footer-link {
  margin-right: 10px;
  color: #333;
  text-decoration: none;
}
</style>