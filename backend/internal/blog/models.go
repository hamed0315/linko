
package blog

type Category struct {
	ID          string `json:"id"`
	Slug        string `json:"slug"`
	Name        string `json:"name"`
	Description string `json:"description,omitempty"`
	SortOrder   int    `json:"sort_order"`
}

type Post struct {
	ID             string   `json:"id"`
	Slug           string   `json:"slug"`
	Title          string   `json:"title"`
	Excerpt        string   `json:"excerpt"`
	Content        string   `json:"content,omitempty"`
	CoverImage     string   `json:"cover_image,omitempty"`
	CategoryID     *string  `json:"category_id,omitempty"`
	CategorySlug   string   `json:"category_slug,omitempty"`
	CategoryName   string   `json:"category_name,omitempty"`
	Tags           []string `json:"tags"`
	Status         string   `json:"status"`
	Views          int      `json:"views"`
	ReadTime       int      `json:"read_time"`
	SEOTitle       string   `json:"seo_title,omitempty"`
	SEODescription string   `json:"seo_description,omitempty"`
	AuthorName     string   `json:"author_name"`
	PublishedAt    string   `json:"published_at,omitempty"`
	CreatedAt      string   `json:"created_at"`
	UpdatedAt      string   `json:"updated_at"`
}
