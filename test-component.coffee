# CoffeeScript Test Component

class TestComponent
  constructor: ->
    @$testComponent = $('#test-component')
    @$searchField = $('.search-field')
    @$submitButton = $('#submit-button')
    @$contentArea = $('[data-cy="content-area"]')
    
  initialize: ->
    @bindEvents()
    @renderItems()
    
  bindEvents: ->
    @$searchField.on 'keyup', @handleSearch
    @$submitButton.on 'click', @handleSubmit
    
  handleSearch: =>
    searchValue = @$searchField.val()
    @find('[data-cy="search-results"]').empty()
    
    if searchValue.length > 0
      @renderSearchResults(searchValue)
      
  handleSubmit: =>
    @$submitButton.attr('disabled', true)
    data = 
      query: @$searchField.val()
      
    # Call API
    $.ajax
      url: '/api/search'
      method: 'POST'
      data: data
      success: (response) =>
        @renderResults(response.items)
      error: (error) =>
        console.error('Error submitting search', error)
      complete: =>
        @$submitButton.attr('disabled', false)
        
  renderItems: ->
    items = [
      { id: 1, name: 'Coffee Item 1' }
      { id: 2, name: 'Coffee Item 2' }
      { id: 3, name: 'Coffee Item 3' }
    ]
    
    @renderResults(items)
    
  renderResults: (items) ->
    $resultsList = @find('.results-list')
    $resultsList.empty()
    
    for item in items
      $item = $("<li data-item-id='#{item.id}'>#{item.name}</li>")
      $resultsList.append($item)
      
  renderSearchResults: (query) ->
    $searchResults = @find('[data-cy="search-results"]')
    $searchResults.show()
    
    # Add loading indicator
    $searchResults.html('<p>Searching for: ' + query + '</p>')
    
  find: (selector) ->
    @$testComponent.find(selector)
    
# Export the component
window.TestComponent = TestComponent