# ⌨️ Spatial OS CLI

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![npm](https://img.shields.io/npm/v/spatial-os-cli.svg)](https://www.npmjs.com/package/spatial-os-cli)

**Command Line Interface for Spatial OS** - Manage spatial infrastructure from your terminal.

## Installation

```bash
npm install -g spatial-os-cli
```

## Quick Start

```bash
# Login to your Spatial OS instance
spatial-os login

# List spaces
spatial-os spaces list

# Create a new anchor
spatial-os anchor create --space my-space --type GPS --lat 37.7749 --lon -122.4194

# List anchors in a space
spatial-os anchor list --space my-space

# Find nearby anchors
spatial-os anchor nearby --lat 37.7749 --lon -122.4194 --radius 1.0

# Generate API key
spatial-os apikey create --name "My App"
```

## Commands

| Command | Description |
|---------|-------------|
| `login` | Authenticate with Spatial OS |
| `logout` | Clear credentials |
| `spaces list` | List all spaces |
| `spaces create` | Create a new space |
| `anchor list` | List anchors in a space |
| `anchor create` | Create a new anchor |
| `anchor nearby` | Find nearby anchors |
| `apikey create` | Generate API key |
| `apikey list` | List API keys |
| `status` | Show connection status |

## Configuration

Config stored at `~/.spatial-os/config.json`:

```json
{
  "apiUrl": "https://api.spatial-os.io",
  "token": "your-jwt-token"
}
```

## Environment Variables

```bash
SPATIAL_OS_API_URL=https://api.spatial-os.io
SPATIAL_OS_TOKEN=your-jwt-token
```

## Support

If you find Spatial OS useful, consider supporting the project:

[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20Us-ff5e5b?logo=ko-fi&logoColor=white)](https://ko-fi.com/nirmalbrj7)
[![GitHub Sponsors](https://img.shields.io/badge/GitHub-Sponsor-ea4aaa?logo=github&logoColor=white)](https://github.com/sponsors/nirmalbrj7)

## License

Apache License 2.0 - see [LICENSE](LICENSE)
