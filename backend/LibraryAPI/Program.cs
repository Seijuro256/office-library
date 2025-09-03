using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "Library API - Extended Implementation",
        Description = "Extended the incomplete API with lending functionality",
        Version = "v1"
    });
});

// Add CORS for React frontend
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configure pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Library API v1");
    });
}

app.UseCors();
app.MapControllers();

app.Run();

// Simple in-memory data for demo
public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public string Owner { get; set; } = string.Empty;
    public bool IsAvailable { get; set; } = true;
    public string? BorrowedBy { get; set; }
    public DateTime? BorrowedDate { get; set; }
}

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    private static List<Book> _books = new()
    {
        new Book { Id = 1, Title = "Clean Code", Author = "Robert Martin", Owner = "John Smith" },
        new Book { Id = 2, Title = "Design Patterns", Author = "Gang of Four", Owner = "Jane Doe", IsAvailable = false, BorrowedBy = "Bob Wilson" }
    };

    [HttpGet]
    public ActionResult<object> GetBooks([FromQuery] string? search, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var filteredBooks = _books.AsEnumerable();
        
        // Apply search filter if provided
        if (!string.IsNullOrWhiteSpace(search))
        {
            filteredBooks = _books.Where(b => 
                b.Title.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                b.Author.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                b.Owner.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                (b.BorrowedBy != null && b.BorrowedBy.Contains(search, StringComparison.OrdinalIgnoreCase)));
        }
        
        var totalCount = filteredBooks.Count();
        var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);
        
        // Actually paginate the results
        var paginatedBooks = filteredBooks
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();
        
        // Return paginated response matching frontend 
        return new
        {
            books = paginatedBooks,    // ← Only books for this page
            totalCount = totalCount,
            page = page,
            pageSize = pageSize,
            totalPages = totalPages
        };
    }

    [HttpPost]  // POST /api/books
    public ActionResult<Book> CreateBook([FromBody] CreateBookRequest request)
    {
        var newBook = new Book
        {
            Id = _books.Max(b => b.Id) + 1, // Simple ID generation
            Title = request.Title,
            Author = request.Author ?? "",
            Owner = request.Owner,
            IsAvailable = true
        };

        _books.Add(newBook);
        return CreatedAtAction(nameof(GetBooks), new { id = newBook.Id }, newBook);
    }

    public class CreateBookRequest
    {
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string Owner { get; set; } = string.Empty;
    }

    [HttpPost("{id}/borrow")]
    public ActionResult<Book> BorrowBook(int id, [FromBody] BorrowRequest request)
    {
        var book = _books.FirstOrDefault(b => b.Id == id);
        if (book == null) return NotFound();
        if (!book.IsAvailable) return BadRequest("Already borrowed");

        book.IsAvailable = false;
        book.BorrowedBy = request.BorrowerName;
        book.BorrowedDate = DateTime.Now;

        return book;
    }

    [HttpPost("{id}/return")]
    public ActionResult<Book> ReturnBook(int id)
    {
        var book = _books.FirstOrDefault(b => b.Id == id);
        if (book == null) return NotFound();

        book.IsAvailable = true;
        book.BorrowedBy = null;
        book.BorrowedDate = null;

        return book;
    }

    [HttpDelete("{id}")]
    public ActionResult DeleteBook(int id)
    {
        var book = _books.FirstOrDefault(b => b.Id == id);
        if (book == null) return NotFound();
        
        _books.Remove(book);
        return NoContent();
    }
}

public class BorrowRequest
{
    public string BorrowerName { get; set; } = string.Empty;
}