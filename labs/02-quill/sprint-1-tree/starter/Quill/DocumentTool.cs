using System.Text;

namespace Quill;

// Quill 0.9: a document is a list of lines with a tiny markup.
//   "# Title"  "## Subtitle"  "### ..."  -> headings
//   "![alt](url)"                        -> image
//   anything else                        -> paragraph
// Every feature re-parses the lines in its own way.
public class DocumentTool
{
    private readonly List<string> _lines;

    public DocumentTool(string text)
    {
        _lines = text.Replace("\r\n", "\n").Split('\n').ToList();
    }

    public string ToHtml()
    {
        var sb = new StringBuilder();
        foreach (var raw in _lines)
        {
            var line = raw.Trim();
            if (line.Length == 0) continue;
            if (line.StartsWith("#"))
            {
                int level = 0;
                while (level < line.Length && line[level] == '#') level++;
                sb.Append("<h" + level + ">" + line.Substring(level).Trim() + "</h" + level + ">\n");
            }
            else if (line.StartsWith("![") && line.Contains("](") && line.EndsWith(")"))
            {
                var alt = line.Substring(2, line.IndexOf("](") - 2);
                var url = line.Substring(line.IndexOf("](") + 2).TrimEnd(')');
                sb.Append("<img alt=\"" + alt + "\" src=\"" + url + "\">\n");
            }
            else
            {
                sb.Append("<p>" + line + "</p>\n");
            }
        }
        return sb.ToString();
    }

    public int WordCount()
    {
        int count = 0;
        foreach (var raw in _lines)
        {
            var line = raw.Trim();
            if (line.Length == 0) continue;
            if (line.StartsWith("![")) continue; // images have no words
            if (line.StartsWith("#")) line = line.TrimStart('#');
            count += line.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
        }
        return count;
    }

    public List<string> Outline()
    {
        var result = new List<string>();
        foreach (var raw in _lines)
        {
            var line = raw.Trim();
            if (!line.StartsWith("#")) continue;
            int level = line.TakeWhile(c => c == '#').Count();
            result.Add(new string(' ', (level - 1) * 2) + line.Substring(level).Trim());
        }
        return result;
    }

    // Replaces text in headings and paragraphs. (Images are left alone... mostly: see the tests.)
    public void ReplaceAll(string find, string replacement)
    {
        for (int i = 0; i < _lines.Count; i++)
        {
            if (_lines[i].TrimStart().StartsWith("![")) continue;
            _lines[i] = _lines[i].Replace(find, replacement);
        }
    }
}
